// Trạm môi trường phòng học, bản Arduino C++ để ĐỐI CHIẾU với firmware MicroPython (firmware/main.py).
// Cùng chân, cùng topic, cùng định dạng JSON → dùng chung server và dashboard.
// Thư viện (Wokwi: tab Library Manager / libraries.txt): PubSubClient, DHT sensor library for ESPx, ArduinoJson.
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHTesp.h>
#include <ArduinoJson.h>

// ---------- cấu hình (giống firmware/config.py) ----------
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";
const char* MQTT_HOST = "broker.hivemq.com";
const uint16_t MQTT_PORT = 1883;
const char* TOPIC_PREFIX = "gth-iot/doi-ten-nay";   // ĐỔI cho giống server
const char* FW_VERSION = "1.0.0-cpp";

const int PIN_DHT = 27, PIN_LDR = 34, PIN_CO2 = 35, PIN_BUTTON = 4, PIN_FAN = 26, PIN_LED = 18;
const uint32_t SAMPLE_MS = 2000;
uint32_t publishMs = 10000;
float fanOnC = 30.0, fanOffC = 28.5;

// ---------- trạng thái ----------
WiFiClient net;
PubSubClient mqtt(net);
DHTesp dht;
String devId;
float tBuf[16], hBuf[16], luxBuf[16], co2Buf[16];
int nT = 0, nH = 0, nLux = 0, nCo2 = 0;
float lastT = NAN;
bool fanOn = false;
String fanMode = "auto";
uint32_t seq = 0, bootId = 0, lastSample = 0, lastPub = 0, nextTry = 0, backoff = 1000;
volatile uint32_t presses = 0, lastIrq = 0;

String topic(const char* kind) { return String(TOPIC_PREFIX) + "/" + devId + "/" + kind; }

// Trung vị của n phần tử đầu mảng (sắp xếp chèn, n nhỏ)
float median(float* a, int n) {
  if (n == 0) return NAN;
  float s[16];
  for (int i = 0; i < n; i++) s[i] = a[i];
  for (int i = 1; i < n; i++) { float x = s[i]; int j = i - 1; while (j >= 0 && s[j] > x) { s[j + 1] = s[j]; j--; } s[j + 1] = x; }
  return n % 2 ? s[n / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
void push(float* a, int& n, float v) { if (isnan(v)) return; if (n < 16) a[n++] = v; }

void IRAM_ATTR onButton() {                      // hàm ngắt: thật ngắn, chỉ đếm
  uint32_t now = millis();
  if (now - lastIrq > 50) presses++;
  lastIrq = now;
}

float readVolts(int pin) { return analogRead(pin) * 3.3f / 4095.0f; }   // board thật: analogReadMilliVolts(pin) / 1000.0
float readLux() {
  float v = readVolts(PIN_LDR);
  if (v >= 3.29f) return 0;
  float r = 10000.0f * max(v, 0.001f) / (3.3f - v);
  return min(100000.0f, powf(50.0f * 1000.0f * powf(10, 0.7f) / r, 1.0f / 0.7f));
}

void applyFan() {
  bool want = fanMode == "on" ? true : fanMode == "off" ? false
            : (!fanOn && lastT >= fanOnC) ? true : (fanOn && lastT <= fanOffC) ? false : fanOn;
  if (want != fanOn) {
    fanOn = want;
    digitalWrite(PIN_FAN, fanOn ? HIGH : LOW);
    JsonDocument ev;
    ev["kind"] = "fan"; ev["on"] = fanOn; ev["mode"] = fanMode; ev["t"] = lastT;
    char buf[128]; serializeJson(ev, buf);
    if (mqtt.connected()) mqtt.publish(topic("event").c_str(), buf);
  }
}

void onMessage(char* t, byte* payload, unsigned int len) {
  JsonDocument d;
  if (deserializeJson(d, payload, len)) return;          // không phải JSON: bỏ qua
  String tp(t);
  if (tp.endsWith("/config")) {
    if (d["fan_on"].is<float>() && d["fan_off"].is<float>()) { fanOnC = d["fan_on"]; fanOffC = d["fan_off"]; }
    if (d["interval"].is<int>()) publishMs = max(2000, (int)d["interval"] * 1000);
    return;
  }
  bool ok = true;
  if (d["fan"].is<const char*>()) {
    String m = d["fan"].as<const char*>();
    if (m == "auto" || m == "on" || m == "off") { fanMode = m; applyFan(); } else ok = false;
  }
  if (d["interval"].is<int>()) publishMs = constrain((int)d["interval"], 2, 600) * 1000;
  JsonDocument ack;
  ack["id"] = d["id"]; ack["ok"] = ok; ack["fan"] = (int)fanOn; ack["mode"] = fanMode; ack["interval"] = publishMs / 1000;
  char buf[160]; serializeJson(ack, buf);
  mqtt.publish(topic("ack").c_str(), buf);
}

void connectStep() {
  if (mqtt.connected() || (int32_t)(millis() - nextTry) < 0) return;
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.begin(WIFI_SSID, WIFI_PASS);
    nextTry = millis() + 5000;                       // chờ Wi-Fi tối đa 5 giây rồi kiểm tra lại
    return;
  }
  String cid = devId + "-" + String(random(0xffff));
  String st = topic("status");
  // connect(id, user, pass, willTopic, willQos, willRetain, willMessage): di chúc LWT
  if (mqtt.connect(cid.c_str(), nullptr, nullptr, st.c_str(), 1, true, "{\"online\":false}")) {
    String on = String("{\"online\":true,\"fw\":\"") + FW_VERSION + "\"}";
    mqtt.publish(st.c_str(), on.c_str(), true);
    mqtt.subscribe(topic("cmd").c_str(), 1);
    mqtt.subscribe(topic("config").c_str(), 1);
    backoff = 1000;
    Serial.println("[net] online");
  } else {
    nextTry = millis() + backoff + random(1024);
    backoff = min<uint32_t>(backoff * 2, 60000);
    Serial.printf("[net] MQTT lỗi %d, thử lại sau %u ms\n", mqtt.state(), backoff);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_FAN, OUTPUT); digitalWrite(PIN_FAN, LOW);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_BUTTON), onButton, FALLING);
  analogSetAttenuation(ADC_11db);
  dht.setup(PIN_DHT, DHTesp::DHT22);
  char id[16]; snprintf(id, sizeof id, "tram-%06llx", (unsigned long long)(ESP.getEfuseMac() >> 24));
  devId = id;
  bootId = esp_random() & 0xffff;
  WiFi.mode(WIFI_STA);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMessage);
  mqtt.setKeepAlive(30);
  mqtt.setBufferSize(512);
  Serial.println("[tram] khởi động " + devId);
}

void loop() {
  uint32_t now = millis();
  connectStep();
  mqtt.loop();                                        // tương đương check_msg() + ping trong MicroPython
  if (presses) {
    presses = 0;
    fanMode = fanMode == "auto" ? "on" : fanMode == "on" ? "off" : "auto";
    applyFan();
  }
  if (now - lastSample >= SAMPLE_MS) {
    lastSample = now;
    TempAndHumidity th = dht.getTempAndHumidity();
    if (dht.getStatus() == DHTesp::ERROR_NONE && th.temperature > -40 && th.temperature < 80) {
      push(tBuf, nT, th.temperature); push(hBuf, nH, th.humidity);
    }
    push(luxBuf, nLux, readLux());
    push(co2Buf, nCo2, 400 + readVolts(PIN_CO2) / 3.3f * 4600);
    if (nT) { lastT = median(tBuf, nT); applyFan(); }
  }
  if (now - lastPub >= publishMs) {
    lastPub = now;
    JsonDocument m;
    m["seq"] = ++seq; m["boot"] = bootId; m["up"] = now / 1000;
    if (nT) m["t"] = roundf(median(tBuf, nT) * 10) / 10; else m["t"] = nullptr;
    if (nH) m["h"] = roundf(median(hBuf, nH) * 10) / 10; else m["h"] = nullptr;
    if (nLux) m["lux"] = roundf(median(luxBuf, nLux));
    if (nCo2) m["co2"] = roundf(median(co2Buf, nCo2));
    m["fan"] = (int)fanOn; m["mode"] = fanMode;
    nT = nH = nLux = nCo2 = 0;
    char buf[256]; serializeJson(m, buf);
    if (mqtt.connected()) mqtt.publish(topic("telemetry").c_str(), buf);
    Serial.println(buf);
  }
  digitalWrite(PIN_LED, mqtt.connected() ? ((now % 3000) < 60) : ((now / 100) % 2));
  delay(20);
}

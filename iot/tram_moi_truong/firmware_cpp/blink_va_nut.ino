// Bài 4–5 bản C++: nháy LED không chặn + nút nhấn có ngắt. So sánh với firmware/buoc/b04, b05.
const int LED = 18, BTN = 4;
volatile uint32_t presses = 0, lastIrq = 0;

void IRAM_ATTR onPress() {
  uint32_t now = millis();
  if (now - lastIrq > 50) presses++;      // chống dội 50 ms
  lastIrq = now;
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BTN), onPress, FALLING);
}

uint32_t last = 0, shown = 0;
void loop() {
  if (millis() - last >= 250) {           // phép trừ số không dấu: đúng cả khi millis() quay vòng
    last = millis();
    digitalWrite(LED, !digitalRead(LED));
  }
  if (presses != shown) { shown = presses; Serial.printf("nhấn %u lần\n", shown); }
}

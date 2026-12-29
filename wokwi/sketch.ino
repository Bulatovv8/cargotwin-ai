#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <ArduinoJson.h>
#define PREFIX "aitu/st2404/cargotwin/artur-20261211-8e41"
DHT dht(15,DHT22); WiFiClient net; PubSubClient mqtt(net);
void command(char* topic, byte* data, unsigned int len){ if(len==1 && (data[0]=='0' || data[0]=='1')){bool alarm=data[0]=='1'; digitalWrite(23,alarm); digitalWrite(22,!alarm); if(alarm) tone(21,1000); else noTone(21); Serial.printf("COMMAND received: %c -> %s\n", data[0], alarm ? "RED / BUZZER ON" : "GREEN / BUZZER OFF");}}
void setup(){Serial.begin(115200); pinMode(23,OUTPUT);pinMode(22,OUTPUT);pinMode(21,OUTPUT);pinMode(18,INPUT_PULLUP);dht.begin();analogReadResolution(12);WiFi.begin("Wokwi-GUEST","",6);mqtt.setServer("broker.hivemq.com",1883);mqtt.setBufferSize(512);mqtt.setCallback(command);Serial.println("CargoTwin AI: connecting WiFi; synthetic acceleration inputs");}
unsigned long last=0, retry=0; unsigned int seq=0; bool openingLatched=false;
void loop(){delay(10);if(digitalRead(18)==LOW) openingLatched=true;if(WiFi.status()!=WL_CONNECTED) {delay(50);return;} if(!mqtt.connected()){if(millis()-retry>=3000){retry=millis();Serial.println("WiFi connected; connecting MQTT...");if(mqtt.connect("cargotwin-artur-20261211-8e41")){mqtt.subscribe(PREFIX "/command");Serial.println("MQTT connected; command subscription active");}else Serial.printf("MQTT failed, rc=%d\n",mqtt.state());}return;} mqtt.loop();if(millis()-last<2500)return;last=millis();float t=dht.readTemperature(), h=dht.readHumidity();if(isnan(t)||isnan(h)){Serial.println("DHT read failed");return;}JsonDocument j;j["seq"]=++seq;j["outer_g"]=1+15*analogRead(34)/4095.0;j["inner_g"]=16*analogRead(35)/4095.0;j["temperature"]=t;j["humidity"]=h;j["opened"]=openingLatched;j["source"]="simulated_acceleration";char buf[320];serializeJson(j,buf);Serial.println(buf);if(mqtt.publish(PREFIX "/telemetry",buf)) openingLatched=false; else Serial.println("Publish failed");}

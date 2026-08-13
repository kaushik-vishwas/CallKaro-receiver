# Add project specific ProGuard rules here.

-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# GetStream / WebRTC
-keep class io.getstream.** { *; }
-keep class org.webrtc.** { *; }
-keep class com.oney.WebRTCModule.** { *; }
-dontwarn org.webrtc.**
-dontwarn io.getstream.**

# Hermes / RN
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.react.** { *; }

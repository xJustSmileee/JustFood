import java.util.Properties
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val keyFile = rootProject.file("keystore.properties")
val key = Properties().apply { if (keyFile.exists()) keyFile.inputStream().use { load(it) } }
val html = file("src/main/assets/index.html").readText()
val appVersion = Regex("name=\"app-version\" content=\"([^\"]+)\"").find(html)?.groupValues?.get(1) ?: "1.0.0"
val minutes = ((System.currentTimeMillis() - 1704067200000L) / 60000L).toInt()

android {
    namespace = "de.privat.justfood"
    compileSdk = 35
    defaultConfig {
        applicationId = "de.privat.justfood"
        minSdk = 29
        targetSdk = 35
        versionCode = minutes
        versionName = appVersion
    }
    signingConfigs {
        create("release") {
            if (keyFile.exists()) {
                storeFile = rootProject.file(key.getProperty("storeFile"))
                storePassword = key.getProperty("storePassword")
                keyAlias = key.getProperty("keyAlias")
                keyPassword = key.getProperty("keyPassword")
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("release")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint { checkReleaseBuilds = false }
}
kotlin { compilerOptions { jvmTarget.set(JvmTarget.JVM_17) } }

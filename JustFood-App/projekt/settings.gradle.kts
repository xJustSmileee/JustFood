pluginManagement {
    val nyxAgp: String by settings
    val nyxKotlin: String by settings
    repositories { google(); mavenCentral(); gradlePluginPortal() }
    plugins {
        id("com.android.application") version nyxAgp
        id("org.jetbrains.kotlin.android") version nyxKotlin
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
}
rootProject.name = "JustFood"
include(":app")

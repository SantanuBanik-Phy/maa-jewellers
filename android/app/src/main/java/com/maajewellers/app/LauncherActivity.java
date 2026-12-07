package com.maajewellers.app;

/**
 * Opens the shop website in a Trusted Web Activity (full-screen Chrome, no address bar once the
 * site's /.well-known/assetlinks.json matches this app's signing key). Links to the site and the
 * home-screen shortcuts open here too. Everything else is configured in AndroidManifest.xml.
 */
public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {
}

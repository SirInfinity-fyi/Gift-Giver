
/*
 * Name: PJ Vallente
 * GiftGiver
 * UC #5 - Setting
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  Pressable
} from 'react-native';
import { router } from 'expo-router';

export default function SettingsScreen() {

  // Stores the user's current preferences
  const [notifications, setNotifications] = useState(true);
  const [shareWishlist, setShareWishlist] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const textColor = darkMode ? '#FFFFFF' : '#262626';

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: darkMode ? '#222222' : '#FAF8F3' }
      ]}
    >

      {/* Application header */}
      <Text style={styles.logo}>GiftGiver</Text>

      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>

      <Text style={[styles.title, { color: textColor }]}>
        Settings
      </Text>

      <Text style={styles.description}>
        Manage your preferences.
      </Text>

      {/* Notification settings */}
      <Text style={styles.sectionTitle}>
        NOTIFICATIONS
      </Text>

      <View style={[
        styles.setting,
        darkMode && styles.darkSetting
      ]}>
        <View style={styles.settingText}>
          <Text style={[styles.label, { color: textColor }]}>
            Notifications
          </Text>

          <Text style={styles.description}>
            Receive reminders and updates.
          </Text>
        </View>

        <Switch
          value={notifications}
          onValueChange={setNotifications}
          trackColor={{ false: '#CCCCCC', true: '#A55E49' }}
        />
      </View>

      {/* Privacy settings */}
      <Text style={styles.sectionTitle}>
        PRIVACY
      </Text>

      <View style={[
        styles.setting,
        darkMode && styles.darkSetting
      ]}>
        <View style={styles.settingText}>
          <Text style={[styles.label, { color: textColor }]}>
            Share Wishlist
          </Text>

          <Text style={styles.description}>
            Allow friends to view your wishlist.
          </Text>
        </View>

        <Switch
          value={shareWishlist}
          onValueChange={setShareWishlist}
          trackColor={{ false: '#CCCCCC', true: '#A55E49' }}
        />
      </View>

      {/* Appearance settings */}
      <Text style={styles.sectionTitle}>
        APPEARANCE
      </Text>

      <View style={[
        styles.setting,
        darkMode && styles.darkSetting
      ]}>
        <View style={styles.settingText}>
          <Text style={[styles.label, { color: textColor }]}>
            Dark Mode
          </Text>

          <Text style={styles.description}>
            Change the appearance of the settings page.
          </Text>
        </View>

        <Switch
          value={darkMode}
          onValueChange={setDarkMode}
          trackColor={{ false: '#CCCCCC', true: '#A55E49' }}
        />
      </View>

      <Text style={styles.footer}>
        GiftGiver Version 1.0
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20
  },

  logo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#A55E49',
    marginBottom: 20
  },

  back: {
    fontSize: 15,
    color: '#A55E49',
    marginBottom: 15
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold'
  },

  description: {
    fontSize: 13,
    color: '#888888',
    marginTop: 4
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#888888',
    marginTop: 25,
    marginBottom: 10
  },

  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EF EDE7'.replace(' ', ''),
    padding: 15,
    borderRadius: 10
  },

  darkSetting: {
    backgroundColor: '#333333'
  },

  settingText: {
    flex: 1,
    marginRight: 10
  },

  label: {
    fontSize: 16,
    fontWeight: '500'
  },

  footer: {
    textAlign: 'center',
    color: '#888888',
    marginTop: 50,
    marginBottom: 30,
    fontSize: 12
  }

});

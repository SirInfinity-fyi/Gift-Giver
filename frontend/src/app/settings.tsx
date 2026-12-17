/*
 * Name: PJ Vallente
 * GiftGiver
 * UC #5 - Setting
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  Pressable
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '../lib/supabase';
import { getMyVisibility, setMyVisibility } from '../lib/wishlist';

export default function SettingsScreen() {

  // Stores the user's current preferences
  const [notifications, setNotifications] = useState(true);
  const [shareWishlist, setShareWishlist] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [error, setError] = useState('');

  // Load the real "share wishlist" setting from the database
  // (the same setting as "Shared with friends" on the Saved page).
  useFocusEffect(
    useCallback(() => {
      getMyVisibility()
        .then((visibility) => setShareWishlist(visibility === 'friends'))
        .catch(() => setError('Could not load your privacy setting.'));
    }, [])
  );

  // Save the change, and undo the switch if it fails
  async function toggleShareWishlist(value: boolean) {
    setShareWishlist(value);
    setError('');
    try {
      await setMyVisibility(value ? 'friends' : 'private');
    } catch {
      setShareWishlist(!value);
      setError('Could not save your privacy setting.');
    }
  }

  async function logOut() {
    await supabase.auth.signOut();
    router.replace('/login');
  }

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

      <Pressable
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace('/friends')
        }
      >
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
          onValueChange={toggleShareWishlist}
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

      {error !== '' && (
        <Text style={styles.error}>{error}</Text>
      )}

      {/* Account */}
      <Pressable style={styles.logoutButton} onPress={logOut}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>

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

  error: {
    color: '#B3261E',
    marginTop: 15
  },

  logoutButton: {
    marginTop: 30,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#A55E49',
    alignItems: 'center'
  },

  logoutText: {
    color: '#A55E49',
    fontSize: 16,
    fontWeight: '600'
  },

  footer: {
    textAlign: 'center',
    color: '#888888',
    marginTop: 50,
    marginBottom: 30,
    fontSize: 12
  }

});
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView
} from 'react-native';

import { supabase } from '../lib/supabase';

export default function Register() {

    // User information
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Registration status
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);

    // Registration function
    async function handleRegister() {

        setMessage('');
        setSuccess(false);

        // Check for empty fields
        if (!fullName.trim() || !email.trim() ||
            !password || !confirmPassword) {

            setMessage('Please complete all fields.');
            return;
        }

        // Check email format
        if (!email.includes('@')) {
            setMessage('Please enter a valid email.');
            return;
        }

        // Check password length
        if (password.length < 8) {
            setMessage('Password must be at least 8 characters.');
            return;
        }

        // Check matching passwords
        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {

            // Register user with Supabase
            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password: password,
                options: {
                    data: {
                        full_name: fullName.trim()
                    }
                }
            });

            if (error) {
                setMessage(error.message);
                return;
            }

            setSuccess(true);

            if (data.session) {
                setMessage('Account created successfully!');
            } else {
                setMessage('Check your email to confirm your registration.');
            }

            // Clear sensitive input
            setPassword('');
            setConfirmPassword('');

        } catch {
            setMessage('Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    // User interface
    return (
        <ScrollView contentContainerStyle={styles.container}>

            <View style={styles.card}>

                <Text style={styles.logo}>GiftGiver</Text>

                <Text style={styles.title}>
                    Create an account
                </Text>

                <Text style={styles.subtitle}>
                    Find the perfect gift for everyone.
                </Text>

                <Text style={styles.label}>Full name</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor="#888"
                    value={fullName}
                    onChangeText={setFullName}
                />

                <Text style={styles.label}>Email</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor="#888"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <Text style={styles.label}>Password</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor="#888"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <Text style={styles.label}>
                    Confirm password
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Confirm your password"
                    placeholderTextColor="#888"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={[
                        styles.button,
                        loading && { opacity: 0.5 }
                    ]}
                    onPress={handleRegister}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Registering...' : 'Register'}
                    </Text>
                </TouchableOpacity>

                {message !== '' && (
                    <Text style={
                        success ? styles.success : styles.error
                    }>
                        {message}
                    </Text>
                )}

            </View>

        </ScrollView>
    );
}

// Page styling
const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F3FA',
        padding: 20
    },

    card: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#FFFFFF',
        padding: 30,
        borderRadius: 15
    },

    logo: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#7954B3',
        textAlign: 'center',
        marginBottom: 20
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#222222'
    },

    subtitle: {
        fontSize: 14,
        color: '#777777',
        textAlign: 'center',
        marginBottom: 25
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 6
    },

    input: {
        borderWidth: 1,
        borderColor: '#DDDDDD',
        borderRadius: 8,
        padding: 12,
        marginBottom: 15,
        fontSize: 16,
        color: '#222222'
    },

    button: {
        backgroundColor: '#7954B3',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    },

    error: {
        color: '#C62828',
        textAlign: 'center',
        marginTop: 15
    },

    success: {
        color: '#218838',
        textAlign: 'center',
        marginTop: 15
    }

});

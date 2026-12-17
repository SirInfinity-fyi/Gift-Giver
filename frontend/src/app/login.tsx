
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Image
} from 'react-native';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function Login() {

    const router = useRouter();

    // User input
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Page status
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Login function
    async function handleLogin() {

        setError('');
        setSuccess('');

        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }

        setLoading(true);

        try {

            const { data, error } =
                await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password: password
                });

            if (error) {

                if (error.message.toLowerCase().includes(
                    'invalid login credentials'
                )) {
                    setError(
                        "Your email and password don't match. " +
                        "Please check both and try again."
                    );
                } else {
                    setError(error.message);
                }

                return;
            }

            if (data.session) {
                setSuccess('Successfully logged in!');
                setPassword('');
                router.replace('/wishlist');
            }

        } catch {
            setError('Unable to log in. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    // User interface
    return (

        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            <View style={styles.content}>

                {/* GiftGiver logo */}

                <View style={styles.logoRow}>

                    <Ionicons
                        name="gift-outline"
                        size={26}
                        color="#B34F36"
                    />

                    <Text style={styles.logo}>GiftGiver</Text>

                    <Text style={styles.logoDot}>•</Text>

                </View>

                {/* Product images */}

                <View style={styles.imageRow}>

                    <Image
                        source={require('../../assets/login/blanket.jpg')}
                        style={styles.sideImage}
                    />

                    <View style={styles.centerImageContainer}>

                        <Image
                            source={require('../../assets/login/rainbow.jpg')}
                            style={styles.centerImage}
                        />

                        <View style={styles.imageCaption}>
                            <Text style={styles.imageCaptionText}>
                                Little joys, shared.
                            </Text>
                        </View>

                    </View>

                    <Image
                        source={require('../../assets/login/hat.jpg')}
                        style={styles.sideImage}
                    />

                </View>

                {/* Welcome message */}

                <Text style={styles.title}>Welcome!</Text>

                <Text style={styles.subtitle}>
                    Good gifts, found by good people.
                    {'\n'}
                    Log in to find the perfect gift for you!
                </Text>

                {/* Login error */}

                {error !== '' && (

                    <View style={styles.errorBox}>

                        <Ionicons
                            name="alert-circle-outline"
                            size={20}
                            color="#B34F36"
                        />

                        <View style={styles.errorContent}>

                            <Text style={styles.errorTitle}>
                                We couldn't log you in
                            </Text>

                            <Text style={styles.errorText}>
                                {error}
                            </Text>

                        </View>

                    </View>

                )}

                {/* Email input */}

                <Text style={styles.label}>Email address</Text>

                <TextInput
                    style={[
                        styles.input,
                        error !== '' && styles.inputError
                    ]}
                    placeholder="you@example.com"
                    placeholderTextColor="#99958F"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                />

                {/* Password input */}

                <Text style={styles.label}>Password</Text>

                <View style={[
                    styles.passwordContainer,
                    error !== '' && styles.inputError
                ]}>

                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Enter your password"
                        placeholderTextColor="#99958F"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoComplete="current-password"
                    />

                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={
                            showPassword
                                ? 'Hide password'
                                : 'Show password'
                        }
                        onPress={() =>
                            setShowPassword(!showPassword)
                        }
                    >

                        <Ionicons
                            name={
                                showPassword
                                    ? 'eye-off-outline'
                                    : 'eye-outline'
                            }
                            size={21}
                            color="#89857E"
                        />

                    </TouchableOpacity>

                </View>

                {/* Forgot password - future feature */}

                <TouchableOpacity
                    onPress={() => setError(
                        'Password recovery is not available yet.'
                    )}
                >
                    <Text style={styles.forgotPassword}>
                        Forgot password?
                    </Text>
                </TouchableOpacity>

                {/* Login button */}

                <TouchableOpacity
                    style={[
                        styles.loginButton,
                        loading && { opacity: 0.6 }
                    ]}
                    onPress={handleLogin}
                    disabled={loading}
                >

                    <Text style={styles.loginButtonText}>

                        {loading
                            ? 'Logging in...'
                            : error
                                ? 'Try logging in again'
                                : 'Log in'}

                    </Text>

                </TouchableOpacity>

                {success !== '' && (
                    <Text style={styles.successText}>
                        {success}
                    </Text>
                )}

                {/* Divider */}

                <View style={styles.dividerRow}>

                    <View style={styles.divider} />

                    <Text style={styles.dividerText}>
                        or continue with
                    </Text>

                    <View style={styles.divider} />

                </View>

                {/* Google login - future feature */}

                <TouchableOpacity
                    style={styles.googleButton}
                    onPress={() => setError(
                        'Google sign-in is not configured yet.'
                    )}
                >

                    <Ionicons
                        name="logo-google"
                        size={18}
                        color="#292923"
                    />

                    <Text style={styles.googleButtonText}>
                        Continue with Google
                    </Text>

                </TouchableOpacity>

                {/* Registration link */}

                <View style={styles.registerRow}>

                    <Text style={styles.registerText}>
                        New to GiftGiver?
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push('/register')}
                    >

                        <Text style={styles.registerLink}>
                            Create an account
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>

        </ScrollView>

    );
}

// Page styling

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FCFAF6',
        padding: 24
    },

    content: {
        width: '100%',
        maxWidth: 400
    },

    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginBottom: 25
    },

    logo: {
        fontSize: 25,
        fontWeight: '500',
        color: '#292923'
    },

    logoDot: {
        color: '#B34F36',
        fontSize: 22
    },

    imageRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 30
    },

    sideImage: {
        flex: 1,
        height: 145,
        borderRadius: 15,
        resizeMode: 'cover'
    },

    centerImageContainer: {
        flex: 1,
        height: 170,
        borderRadius: 15,
        overflow: 'hidden'
    },

    centerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover'
    },

    imageCaption: {
        position: 'absolute',
        bottom: 8,
        left: 4,
        right: 4,
        backgroundColor: '#FCFAF6',
        borderRadius: 15,
        paddingVertical: 6
    },

    imageCaptionText: {
        fontSize: 10,
        fontWeight: '600',
        textAlign: 'center',
        color: '#292923'
    },

    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#292923',
        marginBottom: 8
    },

    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: '#89857E',
        marginBottom: 24
    },

    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#292923',
        marginBottom: 8
    },

    input: {
        backgroundColor: '#F0EDE8',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'transparent',
        padding: 15,
        fontSize: 15,
        color: '#292923',
        marginBottom: 18
    },

    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0EDE8',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'transparent',
        paddingRight: 15
    },

    passwordInput: {
        flex: 1,
        padding: 15,
        fontSize: 15,
        color: '#292923'
    },

    forgotPassword: {
        color: '#B34F36',
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'right',
        marginTop: 12,
        marginBottom: 20
    },

    loginButton: {
        backgroundColor: '#B34F36',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center'
    },

    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600'
    },

    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginVertical: 22
    },

    divider: {
        flex: 1,
        height: 1,
        backgroundColor: '#E5E0DA'
    },

    dividerText: {
        fontSize: 12,
        color: '#89857E'
    },

    googleButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E5E0DA',
        borderRadius: 12
    },

    googleButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#292923'
    },

    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 24
    },

    registerText: {
        fontSize: 13,
        color: '#89857E'
    },

    registerLink: {
        fontSize: 13,
        fontWeight: '600',
        color: '#B34F36'
    },

    errorBox: {
        flexDirection: 'row',
        gap: 10,
        backgroundColor: '#F8E8E3',
        borderRadius: 12,
        padding: 13,
        marginBottom: 18
    },

    errorContent: {
        flex: 1
    },

    errorTitle: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#B34F36',
        marginBottom: 4
    },

    errorText: {
        fontSize: 12,
        lineHeight: 18,
        color: '#B34F36'
    },

    inputError: {
        borderColor: '#B34F36'
    },

    successText: {
        color: '#218838',
        textAlign: 'center',
        marginTop: 15
    }

});

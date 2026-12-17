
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

export default function Register() {

    const router = useRouter();

    // User information
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Password visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    // Registration status
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);

    // Registration function
    async function handleRegister() {

        setMessage('');
        setSuccess(false);

        if (!fullName.trim() || !email.trim() ||
            !password || !confirmPassword) {

            setMessage('Please complete all fields.');
            return;
        }

        if (!email.includes('@')) {
            setMessage('Please enter a valid email address.');
            return;
        }

        if (password.length < 8) {
            setMessage(
                'Your password must contain at least 8 characters.'
            );
            return;
        }

        if (password !== confirmPassword) {
            setMessage('Your passwords do not match.');
            return;
        }

        setLoading(true);

        try {

            const { data, error } =
                await supabase.auth.signUp({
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
                setMessage('Your account has been created!');
                router.replace('/wishlist');
            } else {
                setMessage(
                    'Check your email for a confirmation link ' +
                    'if registration was successful.'
                );
            }

            setPassword('');
            setConfirmPassword('');

        } catch {

            setMessage(
                'Unable to create your account. Please try again.'
            );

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

                {/* GiftGiver branding */}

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
                        source={require(
                            '../../assets/login/blanket.jpg'
                        )}
                        style={styles.sideImage}
                    />

                    <View style={styles.centerImageContainer}>

                        <Image
                            source={require(
                                '../../assets/login/rainbow.jpg'
                            )}
                            style={styles.centerImage}
                        />

                        <View style={styles.imageCaption}>

                            <Text style={styles.imageCaptionText}>
                                Little joys, shared.
                            </Text>

                        </View>

                    </View>

                    <Image
                        source={require(
                            '../../assets/login/hat.jpg'
                        )}
                        style={styles.sideImage}
                    />

                </View>

                {/* Welcome message */}

                <Text style={styles.title}>
                    Join GiftGiver!
                </Text>

                <Text style={styles.subtitle}>
                    Good gifts start here.
                    {'\n'}
                    Create an account to find and share
                    the perfect gifts.
                </Text>

                {/* Registration status */}

                {message !== '' && (

                    <View style={[
                        styles.messageBox,
                        success && styles.successBox
                    ]}>

                        <Ionicons
                            name={
                                success
                                    ? 'checkmark-circle-outline'
                                    : 'alert-circle-outline'
                            }
                            size={20}
                            color={
                                success ? '#218838' : '#B34F36'
                            }
                        />

                        <View style={styles.messageContent}>

                            <Text style={[
                                styles.messageTitle,
                                success && styles.successText
                            ]}>

                                {success
                                    ? 'Registration submitted'
                                    : "We couldn't create your account"}

                            </Text>

                            <Text style={[
                                styles.messageText,
                                success && styles.successText
                            ]}>

                                {message}

                            </Text>

                        </View>

                    </View>

                )}

                {/* Full name */}

                <Text style={styles.label}>Full name</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor="#99958F"
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                    autoComplete="name"
                />

                {/* Email */}

                <Text style={styles.label}>Email address</Text>

                <TextInput
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="#99958F"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                />

                {/* Password */}

                <Text style={styles.label}>Password</Text>

                <View style={styles.passwordContainer}>

                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Create a password"
                        placeholderTextColor="#99958F"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoComplete="new-password"
                    />

                    <TouchableOpacity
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

                <Text style={styles.passwordHint}>
                    Use at least 8 characters.
                </Text>

                {/* Confirm password */}

                <Text style={styles.label}>
                    Confirm password
                </Text>

                <View style={styles.passwordContainer}>

                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Confirm your password"
                        placeholderTextColor="#99958F"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showConfirmPassword}
                        autoCapitalize="none"
                        autoComplete="new-password"
                    />

                    <TouchableOpacity
                        accessibilityLabel={
                            showConfirmPassword
                                ? 'Hide confirmation password'
                                : 'Show confirmation password'
                        }
                        onPress={() =>
                            setShowConfirmPassword(
                                !showConfirmPassword
                            )
                        }
                    >

                        <Ionicons
                            name={
                                showConfirmPassword
                                    ? 'eye-off-outline'
                                    : 'eye-outline'
                            }
                            size={21}
                            color="#89857E"
                        />

                    </TouchableOpacity>

                </View>

                {/* Registration button */}

                <TouchableOpacity
                    style={[
                        styles.registerButton,
                        loading && { opacity: 0.6 }
                    ]}
                    onPress={handleRegister}
                    disabled={loading}
                >

                    <Text style={styles.registerButtonText}>

                        {loading
                            ? 'Creating account...'
                            : 'Create account'}

                    </Text>

                </TouchableOpacity>

                {/* Return to login */}

                <View style={styles.loginRow}>

                    <Text style={styles.loginText}>
                        Already have an account?
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.replace('/login')}
                    >

                        <Text style={styles.loginLink}>
                            Log in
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

    passwordHint: {
        fontSize: 11,
        color: '#89857E',
        marginTop: 7,
        marginBottom: 18
    },

    registerButton: {
        backgroundColor: '#B34F36',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 24
    },

    registerButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600'
    },

    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 24,
        marginBottom: 10
    },

    loginText: {
        fontSize: 13,
        color: '#89857E'
    },

    loginLink: {
        fontSize: 13,
        fontWeight: '600',
        color: '#B34F36'
    },

    messageBox: {
        flexDirection: 'row',
        gap: 10,
        backgroundColor: '#F8E8E3',
        borderRadius: 12,
        padding: 13,
        marginBottom: 18
    },

    messageContent: {
        flex: 1
    },

    messageTitle: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#B34F36',
        marginBottom: 4
    },

    messageText: {
        fontSize: 12,
        lineHeight: 18,
        color: '#B34F36'
    },

    successBox: {
        backgroundColor: '#E8F5E9'
    },

    successText: {
        color: '#218838'
    }

});

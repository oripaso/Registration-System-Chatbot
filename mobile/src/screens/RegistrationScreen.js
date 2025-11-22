import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from "react-native";
import { TextInput, Button } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { registerUser } from "../services/api";

const RegistrationScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fill in all fields",
      });
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Passwords do not match",
      });
      return false;
    }

    if (formData.password.length < 6) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Password must be at least 6 characters",
      });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please enter a valid email address",
      });
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await registerUser(formData);

      if (response.success) {
        // Save user details to AsyncStorage
        await AsyncStorage.setItem("user_name", formData.name);
        await AsyncStorage.setItem("user_email", formData.email);

        Toast.show({
          type: "success",
          text1: "Registration Successful!",
          text2: response.message || "Welcome! Your account has been created.",
          position: "bottom",
          visibilityTime: 2000,
        });

        // Automatically navigate to chatbot after 2 seconds
        setTimeout(() => {
          navigation.navigate("Chatbot");
        }, 2000);

        // Reset form
        setFormData({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Registration Failed",
        text2: error.message || "An error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/Logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Title */}
          <Text style={styles.title}>Register</Text>

          {/* Name Input */}
          <View style={styles.inputContainer}>
            <Icon
              name="account-outline"
              size={20}
              color="#999"
              style={styles.inputIcon}
            />
            <TextInput
              label="Name"
              value={formData.name}
              onChangeText={(value) => handleInputChange("name", value)}
              mode="outlined"
              style={styles.input}
              contentStyle={styles.inputContent}
              outlineColor="#e0e0e0"
              activeOutlineColor="#3949AB"
            />
          </View>

          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Icon
              name="email-outline"
              size={20}
              color="#999"
              style={styles.inputIcon}
            />
            <TextInput
              label="Email"
              value={formData.email}
              onChangeText={(value) => handleInputChange("email", value)}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              contentStyle={styles.inputContent}
              outlineColor="#e0e0e0"
              activeOutlineColor="#3949AB"
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Icon
              name="lock-outline"
              size={20}
              color="#999"
              style={styles.inputIcon}
            />
            <TextInput
              label="Password"
              value={formData.password}
              onChangeText={(value) => handleInputChange("password", value)}
              mode="outlined"
              secureTextEntry={!showPassword}
              style={styles.input}
              contentStyle={styles.inputContent}
              outlineColor="#e0e0e0"
              activeOutlineColor="#3949AB"
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <Icon
              name="lock-check-outline"
              size={20}
              color="#999"
              style={styles.inputIcon}
            />
            <TextInput
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(value) =>
                handleInputChange("confirmPassword", value)
              }
              mode="outlined"
              secureTextEntry={!showConfirmPassword}
              style={styles.input}
              contentStyle={styles.inputContent}
              outlineColor="#e0e0e0"
              activeOutlineColor="#3949AB"
              right={
                <TextInput.Icon
                  icon={showConfirmPassword ? "eye-off" : "eye"}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                />
              }
            />
          </View>

          {/* Register Button */}
          <Button
            mode="contained"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            style={styles.registerButton}
            contentStyle={styles.buttonContent}
            buttonColor="#3949AB"
          >
            Register
          </Button>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login Buttons */}
          <View style={styles.socialContainer}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => {
                Toast.show({
                  type: "info",
                  text1: "Coming Soon",
                  text2: "Google login will be available soon!",
                });
              }}
            >
              <Image
                source={require('../../assets/Button-google.png')}
                style={styles.socialButtonImage}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => {
                Toast.show({
                  type: "info",
                  text1: "Coming Soon",
                  text2: "Facebook login will be available soon!",
                });
              }}
            >
              <Image
                source={require('../../assets/Button-facebook.png')}
                style={styles.socialButtonImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account?</Text>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => navigation.navigate("Login")}
            >
              <Text style={styles.loginButtonText}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#3949AB",
    textAlign: "center",
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 16,
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: 12,
    top: 16,
    zIndex: 1,
  },
  input: {
    backgroundColor: "#ffffff",
    paddingLeft: 40,
  },
  inputContent: {
    paddingLeft: 0,
  },
  registerButton: {
    marginTop: 8,
    marginBottom: 24,
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#e0e0e0",
  },
  dividerText: {
    marginHorizontal: 16,
    color: "#999",
    fontSize: 14,
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
    marginRight: 6,
  },
  socialButtonImage: {
    width: "100%",
    height: 50,
  },
  loginContainer: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  loginText: {
    color: "#7B7B7B",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 14,
    marginBottom: 12,
  },
  loginButton: {
    borderWidth: 1,
    borderColor: "#3949AB",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
  },
  loginButtonText: {
    color: "#3949AB",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default RegistrationScreen;

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-elements';
import { StackScreenProps } from '@react-navigation/stack';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { COLORS } from '../../constants/colors';

type SettingsScreenProps = StackScreenProps<MainStackParamList, 'Settings'>;

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text h3 style={styles.title}>
        Settings
      </Text>

      <Text style={styles.description}>
        This screen would include various app settings:
        {'\n\n'}• Notification preferences{'\n'}
        • Location settings{'\n'}
        • Privacy controls{'\n'}
        • Account management{'\n'}
        • App preferences{'\n'}
        • Matching filters
      </Text>

      <Button
        title="Coming Soon"
        disabled
        buttonStyle={styles.button}
        titleStyle={styles.buttonText}
      />

      <Button
        title="Go Back"
        type="outline"
        onPress={() => navigation.goBack()}
        buttonStyle={styles.backButton}
        titleStyle={styles.backButtonText}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 48,
  },
  button: {
    backgroundColor: COLORS.gray400,
    borderRadius: 8,
    paddingVertical: 16,
    marginBottom: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 16,
  },
  backButtonText: {
    color: COLORS.primary,
    fontSize: 16,
  },
});

export default SettingsScreen;
import { MotiView } from 'moti';
import React, {useState, useEffect} from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

const LabelInput = ({label, onError, inputMode, onChangeText, onSubmitEditing, value, style, secureTextEntry}) => {
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    onError(error)
  }, [error]);
  
  const getFieldType = (label) => {
    const normalized = label.toLowerCase();
    if(normalized.includes('email')){
      return "email"
    }
    if(normalized.includes('password')){
      return "password"
    }
    return 'none'
  };
  
  const fieldType = getFieldType(label);
  const email_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const PASSWORD_RULES = [
  { test: /.{8,}/, message: '•minimum 8 characters' },
  { test: /(?=.*[A-Z])/, message: '•at least one upper-case letter' },
  { test: /(?=.*\d)/, message: '•at least one number' },
  { test: /(?=.*[!@#$%^&*])/, message: '•at least one special-character' },
  { test: /(?=.*[a-z])/, message: '•at least one lower-case letter' },
];
  
  const emailValidation = (text) => {
    if(!email_RE.test(text)) {
      setError("•improperly formed email-address");
      return false
    }
    setError(null);
    return true
  };
  const passwordValidation = (text) => {
    const failedRule = PASSWORD_RULES.find(rule => !rule.test.test(text));
    if (failedRule) {
      setError(failedRule.message);
      return false
    }
    setError(null);
    return true
  };
  
  const handleBlur = () => {
    if (value === '') {
      setFocused(false);
      setError('•required field');
      return;
    } else if(value !== '' && error === '•required field'){
      setError(null)
    }
    setFocused(false);
    if (fieldType === 'email') {
      emailValidation(value);
    }
  };
  
  const handleTextChange = (text) => {
    if (fieldType === 'password') {
      passwordValidation(text);
    }
    onChangeText?.(text);
  };
  
  return (
    <View style={styles.wrapper}>
      <BottomSheetTextInput style={[styles.input, style]} onFocus={() => setFocused(true)} onBlur={handleBlur} inputMode={inputMode} onChangeText={handleTextChange} value={value} secureTextEntry={secureTextEntry} onSubmitEditing={onSubmitEditing}/>
      <MotiView animate={{ transform: focused || value !== '' ? [{ scale: 0.8 }, { translateX: -20 }, { translateY: -15 }] : [{ scale: 1 }, { translateX: 0 }, { translateY: 0 }], }} style={[styles.anim_label,]} transition={{type: 'timing',}} pointerEvents={'none'}><Text style={styles.text}>{label}</Text></MotiView>
      {error && <Text style={{color: '#00f8ae', position: 'absolute', bottom: -7,}}>{error}</Text>}
    </View>
    )
}

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  input: {
    borderColor: 'black',
    borderWidth: 1,
    borderRadius: 10,
    paddingTop: 13,
    paddingBottom: 6,
  },
  
  anim_label: {
    position: 'absolute',
    left: 15,
  },
  
  text: {
    color: 'black',
  },
  
});

export default LabelInput;
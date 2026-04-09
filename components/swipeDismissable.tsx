import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { MotiView } from 'moti';
import {
  GestureDetector,
  Gesture,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import {
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

const DISMISS_THRESHOLD = 150;
const VELOCITY_THRESHOLD = 500;

const SwipeDismissModal = ({ visible, onDismiss, children }) => {
  const { height } = useWindowDimensions();
  const translateY = useSharedValue(0);
  const [shouldDismiss, setShouldDismiss] = useState(false);

  const handleDismissRequest = () => {
    setShouldDismiss(true);
  };

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      translateY.value
    })
    .onChange((event) => {
      translateY.value = event.translationY
    })
    .onFinalize((event) => {
      const shouldDismissModal =
        translateY.value > DISMISS_THRESHOLD ||
        event.velocityY > VELOCITY_THRESHOLD;

      if (shouldDismissModal) {
        translateY.value = withTiming(height, { duration: 250 }, (finished) => {
          if (finished) {
            runOnJS(handleDismissRequest)();
          }
        });
      } else {
        translateY.value = withSpring(0, {
          damping: 50,
          stiffness: 300,
        });
      }
    });

  useEffect(() => {
    if (visible) {
      setShouldDismiss(false);
      translateY.value = withSpring(0, {
        damping: 50,
        stiffness: 300,
      });
    }
  }, [visible]);


  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={styles.gestureRoot}>
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={onDismiss} />
          <GestureDetector gesture={panGesture}>
            <MotiView
              from={{ translateY: height }}
              animate={{ translateY: translateY.value }}
              transition={{
                type: 'spring',
                damping: 50,
                stiffness: 300,
              }}
              style={styles.modalContainer}
            >
              <View style={styles.handleContainer}>
                <View style={styles.handle} />
              </View>
              <View style={styles.contentContainer}>{children}</View>
            </MotiView>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    minHeight: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D1D6',
    borderRadius: 2,
  },
  contentContainer: {
    padding: 24,
  },
});

export default SwipeDismissModal;
import React from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import theme from '../../constants/theme';

/**
 * VR Viewer Screen
 * Renders a 360-degree panorama using A-Frame via WebView.
 */

const VRViewerScreen = ({ route, navigation }) => {
  const { url } = route.params;

  // HTML template for A-Frame VR viewer
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>UrbanSpace VR Tour</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <script src="https://aframe.io/releases/1.4.0/aframe.min.js"></script>
        <style>
          body { margin: 0; overflow: hidden; background-color: #000; }
          .loader {
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            color: white; font-family: sans-serif; font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div id="loader" class="loader">Loading 360° View...</div>
        <a-scene embedded vr-mode-ui="enabled: false">
          <a-assets>
            <img id="panorama" src="${url}" crossorigin="anonymous">
          </a-assets>
          <a-sky src="#panorama" rotation="0 -90 0"></a-sky>
          <a-entity camera look-controls="reverseMouseDrag: true"></a-entity>
        </a-scene>
        <script>
          document.querySelector('a-sky').addEventListener('materialtextureloaded', function () {
            document.getElementById('loader').style.display = 'none';
          });
        </script>
      </body>
    </html>
  `;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>Close VR</Text>
        </TouchableOpacity>
        <Text style={styles.title}>360° Virtual Tour</Text>
      </View>
      
      <WebView
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backBtn: {
    backgroundColor: theme.COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  backText: {
    color: theme.COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  title: {
    color: theme.COLORS.textLight,
    marginLeft: 20,
    fontSize: 16,
    fontWeight: '600',
  },
  webview: {
    flex: 1,
  }
});

export default VRViewerScreen;

import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { CARD_BACK_IMAGE } from '../../services/api';

interface CardBackGraphicProps {
  borderColor?: string;
  accentColor?: string;
  iconSize?: number;
}

export const CardBackGraphic: React.FC<CardBackGraphicProps> = ({
  borderColor = 'rgba(245, 158, 11, 0.45)',
  accentColor = '#f59e0b',
  iconSize = 18,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <View style={[styles.container, { borderColor }]}>
      {/* Sacred Geometry CSS Fallback */}
      <View style={styles.fallbackWrap}>
        <View style={[styles.innerFrame, { borderColor }]}>
          <View style={styles.emblemCircle}>
            <Sparkles size={iconSize} color={accentColor} />
          </View>
        </View>
      </View>

      {!imgFailed && (
        <Image
          source={{ uri: CARD_BACK_IMAGE }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImgFailed(true)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#120826',
    borderRadius: 12,
    borderWidth: 1.2,
    overflow: 'hidden',
  },
  fallbackWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    padding: 5,
    backgroundColor: '#160b2e',
  },
  innerFrame: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(88, 28, 135, 0.25)',
  },
  emblemCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 7, 32, 0.7)',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});

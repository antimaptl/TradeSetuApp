import React from 'react';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';

const UserAvatar = ({ size = 40, style }) => {
  return (
    <LinearGradient
      colors={['#491557', '#e82a7a']}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox="0 0 24 24"
        fill="none"
      >
        <Path
          d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
          fill="#FFFFFF"
        />
      </Svg>
    </LinearGradient>
  );
};

export default UserAvatar;

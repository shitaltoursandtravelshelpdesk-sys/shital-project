import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/colors';

/** Flat illustration for the sign-in footer: light city skyline, road and a brand-blue car. */
const CityCarScene: React.FC<{ width: number; height: number; style?: StyleProp<ViewStyle> }> = ({
  width,
  height,
  style,
}) => (
  <Svg width={width} height={height} viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" style={style}>
    {/* sky */}
    <Rect x={0} y={0} width={400} height={220} fill="#F6EFE4" />

    {/* back buildings */}
    <G fill="#E6DCCB">
      <Rect x={0} y={70} width={55} height={110} />
      <Rect x={60} y={40} width={45} height={140} />
      <Rect x={150} y={55} width={60} height={125} />
      <Rect x={250} y={30} width={40} height={150} />
      <Rect x={330} y={65} width={70} height={115} />
    </G>

    {/* front buildings with windows */}
    <G fill="#CFC1AB">
      <Rect x={20} y={95} width={50} height={85} />
      <Rect x={105} y={75} width={50} height={105} />
      <Rect x={205} y={90} width={55} height={90} />
      <Rect x={290} y={60} width={45} height={120} />
      <Rect x={355} y={100} width={45} height={80} />
    </G>
    <G fill="#EFE6D7">
      {[105, 125, 145].map((y) => (
        <G key={'a' + y}>
          <Rect x={28} y={y} width={10} height={10} />
          <Rect x={52} y={y} width={10} height={10} />
        </G>
      ))}
      {[85, 105, 125, 145].map((y) => (
        <G key={'b' + y}>
          <Rect x={113} y={y} width={10} height={10} />
          <Rect x={137} y={y} width={10} height={10} />
        </G>
      ))}
      {[100, 120, 140].map((y) => (
        <G key={'c' + y}>
          <Rect x={214} y={y} width={10} height={10} />
          <Rect x={240} y={y} width={10} height={10} />
        </G>
      ))}
      {[70, 90, 110, 130, 150].map((y) => (
        <G key={'d' + y}>
          <Rect x={298} y={y} width={10} height={10} />
          <Rect x={318} y={y} width={10} height={10} />
        </G>
      ))}
    </G>

    {/* trees */}
    <G fill="#B7D3C0">
      <Circle cx={88} cy={168} r={12} />
      <Circle cx={185} cy={166} r={14} />
      <Circle cx={345} cy={168} r={12} />
    </G>

    {/* road */}
    <Rect x={0} y={178} width={400} height={42} fill="#0D4A73" />
    <Rect x={0} y={178} width={400} height={4} fill="#CFC1AB" />
    <G fill="#F4C66B" opacity={0.9}>
      {[10, 70, 130, 190, 250, 310, 370].map((x) => (
        <Rect key={x} x={x} y={201} width={30} height={3} rx={1.5} />
      ))}
    </G>

    {/* car */}
    <G transform="translate(140 140)">
      <Path d="M8 38 L12 22 Q14 16 22 16 L40 16 L52 2 Q55 0 60 0 L92 0 Q98 0 102 4 L116 18 L128 20 Q138 22 138 32 L138 40 Q138 44 134 44 L10 44 Q6 44 8 38 Z" fill={colors.primary} />
      <Path d="M56 4 L70 4 L70 17 L44 17 Z" fill="#BFD3EE" />
      <Path d="M75 4 L92 4 Q96 4 99 7 L109 17 L75 17 Z" fill="#BFD3EE" />
      <Rect x={130} y={26} width={8} height={5} rx={2} fill="#F4C66B" />
      <Rect x={8} y={26} width={6} height={5} rx={2} fill="#F87171" />
      <Rect x={60} y={24} width={10} height={2.5} rx={1} fill="#BFD3EE" />
      <Rect x={92} y={24} width={10} height={2.5} rx={1} fill="#BFD3EE" />
      <Circle cx={36} cy={44} r={11} fill="#1F2937" />
      <Circle cx={36} cy={44} r={5} fill="#D1D5DB" />
      <Circle cx={112} cy={44} r={11} fill="#1F2937" />
      <Circle cx={112} cy={44} r={5} fill="#D1D5DB" />
    </G>
  </Svg>
);

export default CityCarScene;

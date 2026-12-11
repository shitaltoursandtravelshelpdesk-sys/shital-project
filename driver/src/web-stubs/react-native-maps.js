// Web-only placeholder: react-native-maps has no browser support.
import React from 'react';
import { View, Text } from 'react-native';

const MapView = React.forwardRef(({ style, children }, _ref) =>
  React.createElement(View, { style: [{ backgroundColor: '#dde3ea', alignItems: 'center', justifyContent: 'center' }, style] },
    React.createElement(Text, { style: { color: '#555' } }, 'Map is not available on web')));
const Empty = () => null;
export default MapView;
export const Marker = Empty;
export const Polyline = Empty;
export const Polygon = Empty;
export const Circle = Empty;
export const Callout = Empty;
export const PROVIDER_GOOGLE = 'google';
export const PROVIDER_DEFAULT = undefined;

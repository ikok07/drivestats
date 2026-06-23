import MapView, { Polyline, Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { StyleSheet } from 'react-native';
import { SVG_COLORS } from '~/lib/constants';

type LatLng = { latitude: number; longitude: number };

type Props = {
  waypoints: LatLng[];
  userLocation?: LatLng | null;
  onInteractionStart?: () => void;
};

export function DriveMapView({ waypoints, userLocation, onInteractionStart }: Props) {
  const initialRegion = userLocation
    ? {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : undefined;

  return (
    <MapView
      style={StyleSheet.absoluteFill}
      provider={PROVIDER_DEFAULT}
      showsUserLocation
      showsMyLocationButton={false}
      showsCompass={false}
      initialRegion={initialRegion}
      onRegionChangeStart={onInteractionStart}
    >
      {waypoints.length > 1 && (
        <Polyline
          coordinates={waypoints}
          strokeColor={SVG_COLORS.active}
          strokeWidth={4}
        />
      )}
      {waypoints.length > 0 && (
        <Marker
          coordinate={waypoints[0]}
          pinColor={SVG_COLORS.track}
          title="Start"
        />
      )}
    </MapView>
  );
}

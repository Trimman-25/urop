import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';

const HeatmapLayer = ({ points }) => {
    const map = useMap();

    useEffect(() => {
        if (!points.length) return;

        const heat = L.heatLayer(points, {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            gradient: { 0.4: 'blue', 0.6: 'cyan', 0.7: 'lime', 0.8: 'yellow', 1.0: 'red' } // Standard heat gradient
        }).addTo(map);

        return () => {
            map.removeLayer(heat);
        };
    }, [points, map]);

    return null;
};

const FlyToController = ({ location }) => {
    const map = useMap();
    useEffect(() => {
        if (location) {
            map.flyTo(location, 16, { duration: 1.5 });
        }
    }, [location, map]);
    return null;
};

const SensorMap = ({ sensors, showHeatmap, flyTo, center = [40.7128, -74.0060], zoom = 13 }) => {
    const getColor = (status) => {
        switch (status) {
            case 'Fire Risk': return '#d32f2f'; // Red
            case 'Warning': return '#ff9800';   // Orange
            default: return '#4caf50';          // Green
        }
    };

    const heatPoints = sensors.map(s => [s.latitude, s.longitude, s.temperature ? s.temperature / 100 : 0.5]);

    return (
        <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%', borderRadius: '16px' }}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <FlyToController location={flyTo} />

            {flyTo && (
                <CircleMarker center={flyTo} radius={12} pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.3 }}>
                    <Popup>Searched Location</Popup>
                </CircleMarker>
            )}

            {showHeatmap ? (
                <HeatmapLayer points={heatPoints} />
            ) : (
                sensors.map((sensor) => (
                    <CircleMarker
                        key={sensor.sensor_id}
                        center={[sensor.latitude, sensor.longitude]}
                        radius={8}
                        pathOptions={{
                            color: getColor(sensor.alert_status),
                            fillColor: getColor(sensor.alert_status),
                            fillOpacity: 0.7
                        }}
                    >
                        <Popup>
                            <strong>{sensor.sensor_id}</strong><br />
                            Status: {sensor.alert_status}<br />
                            Temp: {sensor.temperature}°C<br />
                            Smoke: {sensor.smoke}<br />
                            Gas: {sensor.gas}
                        </Popup>
                    </CircleMarker>
                ))
            )}
        </MapContainer>
    );
};

export default SensorMap;

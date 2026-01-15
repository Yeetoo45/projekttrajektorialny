package pl.edu.agh.aolesek.bts.trajectory.generator.poi.osm.model;

import java.util.List;
import java.util.Map;

import lombok.Data;

//struktura zawierająca informacje na temat Poi
@Data
public class OsmPoiModel {

    List<OsmModelElement> elements;

    @Data
    public class OsmModelElement {

        String type;

        long id;

        double lat;

        double lon;

        // For way/relation elements, Overpass returns center coordinates in this nested
        // object
        Center center;

        Map<String, String> tags;

        // Helper method to get effective latitude (handles both nodes and ways)
        public double getEffectiveLat() {
            if (lat != 0.0) {
                return lat;
            }
            if (center != null) {
                return center.getLat();
            }
            return 0.0;
        }

        // Helper method to get effective longitude (handles both nodes and ways)
        public double getEffectiveLon() {
            if (lon != 0.0) {
                return lon;
            }
            if (center != null) {
                return center.getLon();
            }
            return 0.0;
        }
    }

    @Data
    public static class Center {
        double lat;
        double lon;
    }
}

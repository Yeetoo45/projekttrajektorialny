package pl.edu.agh.aolesek.bts.trajectory.generator.poi.osm;

import java.util.Collection;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

import java.util.Collections;

import com.google.common.collect.ImmutableMap;
import com.google.inject.Inject;

import lombok.extern.log4j.Log4j2;
import pl.edu.agh.aolesek.bts.trajectory.generator.app.Config;
import pl.edu.agh.aolesek.bts.trajectory.generator.app.Parameters;
import pl.edu.agh.aolesek.bts.trajectory.generator.model.Level;
import pl.edu.agh.aolesek.bts.trajectory.generator.model.Pair;
import pl.edu.agh.aolesek.bts.trajectory.generator.model.Point;
import pl.edu.agh.aolesek.bts.trajectory.generator.model.profile.IProfile;
import pl.edu.agh.aolesek.bts.trajectory.generator.poi.AbstractPoiGenerator;
import pl.edu.agh.aolesek.bts.trajectory.generator.poi.IPoi;
import pl.edu.agh.aolesek.bts.trajectory.generator.poi.IPricesProvider;
import pl.edu.agh.aolesek.bts.trajectory.generator.poi.ISpentTimeProvider;
import pl.edu.agh.aolesek.bts.trajectory.generator.poi.osm.model.OsmPoiModel;
import pl.edu.agh.aolesek.bts.trajectory.generator.poi.recommender.IPoiRecommender;
import pl.edu.agh.aolesek.bts.trajectory.generator.retrofit.RetrofitClientFactory;

import java.util.Map;
import java.util.HashMap;

//klasa tworząca zapytania do Overpassa.
// W jej ramach wywoływane są zapytania, ustalany jest format w jakim chcemy uzyskać odpowiedź na zapytanie, tworzone są informacje
// dla loggera, wyznaczane są ceny i średni czas jaki ma być spędzony w tym Poi
@Log4j2
public class OsmPoiGenerator extends AbstractPoiGenerator<OsmPoiAdapter> {

    // Mapping of category names to OSM key=value pairs
    private static final Map<String, String> CATEGORY_TO_OSM_TAG = new HashMap<>();
    static {
        // Amenities
        CATEGORY_TO_OSM_TAG.put("restaurant", "[\"amenity\"=\"restaurant\"]");
        CATEGORY_TO_OSM_TAG.put("bar", "[\"amenity\"=\"bar\"]");
        CATEGORY_TO_OSM_TAG.put("cafe", "[\"amenity\"=\"cafe\"]");
        CATEGORY_TO_OSM_TAG.put("cinema", "[\"amenity\"=\"cinema\"]");
        CATEGORY_TO_OSM_TAG.put("theatre", "[\"amenity\"=\"theatre\"]");
        CATEGORY_TO_OSM_TAG.put("nightclub", "[\"amenity\"=\"nightclub\"]");
        CATEGORY_TO_OSM_TAG.put("night_club", "[\"amenity\"=\"nightclub\"]");
        CATEGORY_TO_OSM_TAG.put("casino", "[\"amenity\"=\"casino\"]");
        CATEGORY_TO_OSM_TAG.put("place_of_worship", "[\"amenity\"=\"place_of_worship\"]");
        CATEGORY_TO_OSM_TAG.put("marketplace", "[\"amenity\"=\"marketplace\"]");
        CATEGORY_TO_OSM_TAG.put("arts_centre", "[\"amenity\"=\"arts_centre\"]");

        // Tourism
        CATEGORY_TO_OSM_TAG.put("museum", "[\"tourism\"=\"museum\"]");
        CATEGORY_TO_OSM_TAG.put("aquarium", "[\"tourism\"=\"aquarium\"]");
        CATEGORY_TO_OSM_TAG.put("zoo", "[\"tourism\"=\"zoo\"]");
        CATEGORY_TO_OSM_TAG.put("theme_park", "[\"tourism\"=\"theme_park\"]");
        CATEGORY_TO_OSM_TAG.put("viewpoint", "[\"tourism\"=\"viewpoint\"]");
        CATEGORY_TO_OSM_TAG.put("gallery", "[\"tourism\"=\"gallery\"]");
        CATEGORY_TO_OSM_TAG.put("artwork", "[\"tourism\"=\"artwork\"]");
        CATEGORY_TO_OSM_TAG.put("attraction", "[\"tourism\"=\"attraction\"]");

        // Historic
        CATEGORY_TO_OSM_TAG.put("monument", "[\"historic\"=\"monument\"]");
        CATEGORY_TO_OSM_TAG.put("memorial", "[\"historic\"=\"memorial\"]");
        CATEGORY_TO_OSM_TAG.put("castle", "[\"historic\"=\"castle\"]");
        CATEGORY_TO_OSM_TAG.put("ruins", "[\"historic\"=\"ruins\"]");
        CATEGORY_TO_OSM_TAG.put("battlefield", "[\"historic\"=\"battlefield\"]");
        CATEGORY_TO_OSM_TAG.put("monastery", "[\"historic\"=\"monastery\"]");
        CATEGORY_TO_OSM_TAG.put("church", "[\"building\"=\"church\"]");
        CATEGORY_TO_OSM_TAG.put("synagogue", "[\"building\"=\"synagogue\"]");
        CATEGORY_TO_OSM_TAG.put("archaeological_site", "[\"historic\"=\"archaeological_site\"]");

        // Leisure
        CATEGORY_TO_OSM_TAG.put("park", "[\"leisure\"=\"park\"]");
        CATEGORY_TO_OSM_TAG.put("stadium", "[\"leisure\"=\"stadium\"]");
        CATEGORY_TO_OSM_TAG.put("spa", "[\"leisure\"=\"spa\"]");
        CATEGORY_TO_OSM_TAG.put("bowling", "[\"leisure\"=\"bowling_alley\"]");
        CATEGORY_TO_OSM_TAG.put("bowling_alley", "[\"leisure\"=\"bowling_alley\"]");
        CATEGORY_TO_OSM_TAG.put("swimming_pool", "[\"leisure\"=\"swimming_pool\"]");
        CATEGORY_TO_OSM_TAG.put("fitness_centre", "[\"leisure\"=\"fitness_centre\"]");
        CATEGORY_TO_OSM_TAG.put("playground", "[\"leisure\"=\"playground\"]");
        CATEGORY_TO_OSM_TAG.put("garden", "[\"leisure\"=\"garden\"]");

        // Shops
        CATEGORY_TO_OSM_TAG.put("store", "[\"shop\"]");
        CATEGORY_TO_OSM_TAG.put("jewelry_store", "[\"shop\"=\"jewelry\"]");
        CATEGORY_TO_OSM_TAG.put("beauty_salon", "[\"shop\"=\"beauty\"]");
        CATEGORY_TO_OSM_TAG.put("mall", "[\"shop\"=\"mall\"]");
        CATEGORY_TO_OSM_TAG.put("supermarket", "[\"shop\"=\"supermarket\"]");
        CATEGORY_TO_OSM_TAG.put("bakery", "[\"shop\"=\"bakery\"]");

        // Landuse and other
        CATEGORY_TO_OSM_TAG.put("cemetery", "[\"landuse\"=\"cemetery\"]");
        CATEGORY_TO_OSM_TAG.put("town_square", "[\"place\"=\"square\"]");
        CATEGORY_TO_OSM_TAG.put("planetarium", "[\"amenity\"=\"planetarium\"]");
        CATEGORY_TO_OSM_TAG.put("dive_centre", "[\"amenity\"=\"dive_centre\"]");
        CATEGORY_TO_OSM_TAG.put("art_gallery", "[\"tourism\"=\"gallery\"]");
    }

    private final OverpassApi api;

    private final AtomicInteger requestsCount = new AtomicInteger(0);

    private final ISpentTimeProvider spentTimeProvider;

    private final IPricesProvider pricesProvider;

    // konstruktor
    @Inject
    public OsmPoiGenerator(Config parameters, ISpentTimeProvider spentTimeProvider, IPricesProvider pricesProvider,
            IPoiRecommender recommender) {
        super(parameters, recommender);
        this.spentTimeProvider = spentTimeProvider;
        this.pricesProvider = pricesProvider;
        api = RetrofitClientFactory.getRetrofitInstance(parameters.get(Parameters.OVERPASS_URL))
                .create(OverpassApi.class);
    }

    // informacje dla loggera
    @Override
    public void logStats() {
        log.info(String.format("Sent %d Overpass API requests.", requestsCount.get()));
    }

    // wyszukiwanie punktu i informacja dla loggera
    @Override
    protected Collection<OsmPoiAdapter> searchPois(String category, IProfile profile) {
        // Rate limiting: add delay between requests to avoid 429 Too Many Requests
        try {
            Thread.sleep(200); // 200ms delay between requests
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        requestsCount.getAndIncrement();
        final String overpassQuery = createOverpasQueryForSearchByTag(bBoxAsString(profile), category);
        profile.getLogger().debug(
                String.format("Overpass query for %s, category %s: %s", profile.getFullName(), category, overpassQuery),
                ImmutableMap.of("query", overpassQuery));
        return api.searchPois(overpassQuery)
                .map(OsmPoiModel::getElements)
                .onErrorReturn(throwable -> {
                    profile.getLogger().warn("An error occured while searching POIs.", throwable);
                    return Collections.emptyList();
                })
                .blockingGet()
                .stream()
                .map(osmModel -> new OsmPoiAdapter(osmModel, category))
                .collect(Collectors.toList());
    }

    private String createOverpasQueryForSearchByTag(String bbox, String category) {
        String osmTag = CATEGORY_TO_OSM_TAG.get(category.toLowerCase());
        if (osmTag != null) {
            // Use proper OSM tag-based query with both nodes and ways
            return String.format("[out:json];(node(%s)%s;way(%s)%s;);out center;", bbox, osmTag, bbox, osmTag);
        } else {
            // Fallback: search in 'name' tag for unknown categories
            log.warn("Unknown category '{}', using name-based fallback search", category);
            return String.format("[out:json];(node(%s)[\"name\"~\"%s\",i];way(%s)[\"name\"~\"%s\",i];);out center;",
                    bbox, category, bbox, category);
        }
    }

    private String bBoxAsString(IProfile profile) {
        final Pair<Point, Point> bbox = super.resolveBbox(profile);
        final Point topLeft = bbox.getFirst();
        final Point bottomRight = bbox.getSecond();

        // south, west, north, east
        return String.format(Locale.ROOT, "%f,%f,%f,%f", bottomRight.getLat(), topLeft.getLon(), topLeft.getLat(),
                bottomRight.getLon());
    }

    // wyznaczanie średniego czasu spędzonego w obiekcie
    @Override
    protected long resolveAverageSecondsSpent(OsmPoiAdapter poi) {
        return spentTimeProvider.resolveSecondsSpent(poi);
    }

    // wyznaczanie poziomu cenowego
    @Override
    protected Level resolvePriceLevel(IPoi element) {
        return pricesProvider.resolvePriceLevel(element);
    }
}

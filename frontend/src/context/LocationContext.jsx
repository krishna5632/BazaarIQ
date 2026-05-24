import {

  createContext,

  useContext,

  useEffect,

  useState

} from "react";

export const LocationContext =
  createContext();

export const LocationProvider =
  ({ children }) => {

    const [location, setLocation] =
      useState(null);

    const [showLocationPopup, setShowLocationPopup] =
      useState(false);

    useEffect(() => {

      const savedLocation =

        localStorage.getItem(
          "userLocation"
        );

      if (savedLocation) {
        const parsedLocation =
          JSON.parse(savedLocation);

        setLocation({
          ...parsedLocation,
          latitude: Number(parsedLocation.latitude),
          longitude: Number(parsedLocation.longitude),
        });
      }

    }, []);

    return (

      <LocationContext.Provider

        value={{

          location,

          setLocation,

          showLocationPopup,

          setShowLocationPopup
        }}
      >

        {children}

      </LocationContext.Provider>
    );
};

export const useLocationContext =
  () => {

    return useContext(
      LocationContext
    );
};
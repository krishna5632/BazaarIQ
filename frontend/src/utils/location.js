export const getUserLocation = () => {

  return new Promise(

    (resolve, reject) => {

      if (!navigator.geolocation) {

        reject(
          "Geolocation not supported"
        );

        return;
      }

      navigator.geolocation.getCurrentPosition(

        async (position) => {

          const latitude =
            position.coords.latitude;

          const longitude =
            position.coords.longitude;

          try {

            // Reverse Geocoding
            const response =
              await fetch(

                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
              );

            const data =
              await response.json();

            const address =
              data.display_name;

            resolve({

              latitude,

              longitude,

              address
            });

          } catch (error) {

            resolve({

              latitude,

              longitude,

              address:
                "Unknown Location"
            });
          }
        },

        (error) => {

          reject(error.message);
        }
      );
    }
  );
};
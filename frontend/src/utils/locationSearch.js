export const searchLocations =
  async (query) => {

    if (!query) return [];

    try {

      const response =
        await fetch(

          `https://nominatim.openstreetmap.org/search?format=json&q=${query}&countrycodes=in&limit=5`
        );

      const data =
        await response.json();

      return data;

    } catch (error) {

      console.log(error);

      return [];
    }
  };
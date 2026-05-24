import axios from "axios";

export const searchProducts =
  async (payload) => {

    try {

      const response =
        await axios.post(

          "/api/compare",

          payload
        );

      return response.data;

    } catch (error) {

      console.log(error);

      throw error;
    }
  };

import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

http.route({
  path: "/api/sensor",
  method: "POST",

  handler: httpAction(async (ctx, request) => {
    try {
      const data = await request.json();

      const ph = Number(data.ph);
      const temperature = Number(data.temperature);

      const plant = String(data.plant || "Kacang Panjang");
      const deviceId = String(data.deviceId || "ESP8266-POC-01");

      if (
        !Number.isFinite(ph) ||
        !Number.isFinite(temperature) ||
        ph < 0 || ph > 14 ||
        temperature < -55 || temperature > 125
      ) {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Data sensor tidak valid"
          }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
      }

      const status =
        ph >= 5.5 && ph <= 7.5
          ? "NORMAL"
          : "PERLU PERHATIAN";

      await ctx.runMutation(api.sensors.addReading, {
        plant,
        ph,
        temperature,
        deviceId,
        status
      });

      return new Response(
        JSON.stringify({
          success: true,
          message: "Data sensor berhasil disimpan"
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

    } catch (error) {
      console.error("Gagal menerima data sensor:", error);

      return new Response(
        JSON.stringify({
          success: false,
          message: "Gagal menyimpan data sensor"
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }
  })
});

export default http;

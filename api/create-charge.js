
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const secretKey = process.env.OMISE_SECRET_KEY;

  if (!secretKey || !secretKey.startsWith("skey_test_")) {
    return res.status(500).json({
      error: "Test Secret Key is not configured"
    });
  }

  try {
    const products = {
      phone: {
        name: "Smart Phone",
        price: 19900
      },
      laptop: {
        name: "Ultra Laptop",
        price: 39900
      },
      headphone: {
        name: "Wireless Headphone",
        price: 5900
      }
    };

    const items = req.body?.items;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: "Invalid cart items"
      });
    }

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = products[item.id];
      const quantity = Number(item.quantity);

      if (
        !product ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
      ) {
        return res.status(400).json({
          error: "Invalid product or quantity"
        });
      }

      total += product.price * quantity;

      orderItems.push({
        id: item.id,
        name: product.name,
        quantity,
        price: product.price
      });
    }

    // ค่าจัดส่งมาตรฐาน 50 บาท
    const shippingCost = 50;
    const grandTotal = total + shippingCost;

    // Opn ใช้หน่วยสตางค์
    const amount = grandTotal * 100;

    const params = new URLSearchParams();

    params.append("amount", String(amount));
    params.append("currency", "THB");
    params.append("source[type]", "promptpay");
    params.append("description", "MONO Store Test Order");

    const authorization = Buffer
      .from(secretKey + ":")
      .toString("base64");

    const response = await fetch(
      "https://api.omise.co/charges",
      {
        method: "POST",
        headers: {
          "Authorization": "Basic " + authorization,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      }
    );

    const charge = await response.json();

    if (!response.ok) {
      console.error("Opn API error:", charge);

      return res.status(400).json({
        error: "Unable to create payment"
      });
    }

    const qrImage =
      charge.source?.scannable_code?.image?.download_uri;

    if (!qrImage) {
      return res.status(502).json({
        error: "Payment QR code was not returned"
      });
    }

    return res.status(200).json({
      success: true,
      chargeId: charge.id,
      status: charge.status,
      amount: grandTotal,
      currency: "THB",
      qrImage,
      items: orderItems,
      shippingCost
    });

  } catch (error) {
    console.error("Create charge error:", error);

    return res.status(500).json({
      error: "Internal server error"
    });
  }
}

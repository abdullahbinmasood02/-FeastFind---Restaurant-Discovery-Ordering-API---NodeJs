const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const factory = require("./factoryHandler");
const menuItemModel = require("../models/menuItemModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

exports.getCheckoutSession = catchAsync(async (req, res, next) => {
  //get the current menu item

  const item = await menuItemModel.findById(req.params.menuItemId);

  if (!item) return next(new AppError("No menu item found with that ID", 404));

  //create checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    success_url: `${req.protocol}://${req.get("host")}/`,
    cancel_url: `${req.protocol}://${req.get("host")}/`,
    customer_email: req.user.email,
    client_reference_id: req.params.menuItemId,
    line_items: [
      {
        price_data: {
          currency: "usd",
          //stripe takes amounts in cents
          unit_amount: Math.round((item.price - (item.discount || 0)) * 100),
          product_data: {
            name: item.name,
            ...(item.description && { description: item.description }),
          },
        },
        quantity: 1,
      },
    ],
  });

  //send the session to the client
  res.status(200).json({
    status: "success",
    session,
  });
});

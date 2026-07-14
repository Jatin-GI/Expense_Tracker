const dotenv = require("dotenv");
const app = require("./app");
const color = require("colors");
const { sequelize } = require("./models");

dotenv.config();

const PORT = process.env.PORT || 5050;

const server = async () => {
  try {
    await sequelize.authenticate();
    console.log(color.bgCyan("DB connection established"));

    // alter on deploy keeps schema in sync; disable later if cold starts feel slow
    await sequelize.sync({ alter: true });
    console.log(color.bgBlue("Data sync successfully"));

    app.listen(PORT, () => {
      console.log(color.bgGreen(`server running at ${PORT}`));
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

server();

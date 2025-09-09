const express = require("express");

const fs = require("fs");

const app = express();
//before we send the data we need to read it so first read it before sending

//this is the middlewear for doing the post command
app.use(express.json());

//Data here will not go into the event block and
// onlyy run onces the code is executed and
// that too when the application starts

//__dirname will give current folder
//JSON.parse--> will convert the json into javascript array of objects
const tours = JSON.parse(
  fs.readFileSync(
    "D:/node.js/express/4-natours/starter/dev-data/data/tours-simple.json",
  ),
);

// this is for get
app.get("/api/v1/tours", (req, res) => {
  // this will go inside the event block
  // a route handler --> is a function that gets executed
  //  when a request matches a specific route.

  //here tours is the resource and api/v1/tours this is the route

  res.status(200).json({
    status: "success",
    result: tours.length,
    data: {
      //here tours is the name of the endpoint
      tours,
    },
  });
});

//this is for post and make sure that route is same for both post and get
app.post("/api/v1/tours", (req, res) => {
  //console.log(req.body);

  const newId = tours[tours.length - 1].id + 1;

  //Object.assign is used to merge object in json

  //   const tours = [
  //                    { id: 1, name: 'Safari Adventure', price: 500 },
  //                    { id: 2, name: 'City Tour', price: 150 },
  //                    { id: 3, name: 'Beach Holiday', price: 300 }
  //                  ];

  //   const req = {
  //     body: {
  //       name: 'Mountain Trekking',
  //       price: 450
  //     }
  //   };

  const newTour = { id: newId, ...req.body };
  tours.push(newTour);
  //json.stringify ---> used to convert javascript object into an json

  fs.writeFile(
    "D:/node.js/express/4-natours/starter/dev-data/data/tours-simple.json",
    JSON.stringify(tours),
    (err) => {
      //status code 200->files is okay ,201-> created file
      /*

            const goa = ["Beach tour", "Old forts", "Sunset cruise"];
            
            const response = {
              data: {
                tours: goa
              }
            };

             */

      res.status(201).json({
        status: 201,
        data: {
          tours: newTour,
        },
      });
    },
  );
});

//----------------MAKING OF END POINTS-------------------
app.get("/api/v1/tours/:id", (req, res) => {
  console.log(req.params); // used to read the parameters from the user
  const id = req.params.id * 1;
  if (id > tours.length) {
    res.status(404).json({
      status: "fail",
      message: "invalid id",
    });
  }
  const perTour = tours.find((el) => el.id === id);
  res.status(200).json({
    status: "success",
    data: {
      perTour,
    },
  });
});

//--------------------------WRITING A PATCH REQUEST--------------------
app.patch("/api/v1/tours/:id", (req, res) => {
  console.log(req.params);

  if (req.params.id * 1 > tours.length) {
    return res.status(404).json({
      status: "fail",
      message: "invalid id",
    });
  }
  res.status(200).json({
    status: "success",
    data: {
      tour: "<Updating tour here...>",
    },
  });
});

//-----------------------REFACTORING OUR ROUTES--------------------
const getAllRoutes = (req, res) => {
  console.log(req.params);

  if (req.params.id * 1 > tours.length) {
    return res.status(404).json({
      status: "fail",
      message: "invalid id",
    });
  }
  res.status(200).json({
    status: "success",
    data: {
      tour: "<Updating tour here...>",
    },
  });
};

app.get("/api/v1/tours", getAllRoutes);

//--------------------------THIS IS FOR LISTENING TO THE PORT-----------------
const port = 3000;
app.listen(port, () => {
  console.log(`Listening to the port ${port}`);
});

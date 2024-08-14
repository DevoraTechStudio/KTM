const express = require("express"),
    mongoose = require("mongoose"),
    passport = require("passport"),
    bodyParser = require("body-parser"),
    
    LocalStrategy = require("passport-local"),
    passportLocalMongoose = 
    require("passport-local-mongoose");
    const session = require("express-session");
    const cookieParser = require("cookie-parser");
    const md5 = require('md5');
    const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true , limit: '10gb'}));
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json({ limit: '10gb' }));
const User = require("./model/User");
const Truck = require("./model/Truck");
const Trailer = require('./model/Trailer');
const trip = require('./model/Order');


const route = require('./routes/route');
const multer = require('multer');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const Driver = require("./model/Driver");
const moment = require('moment');
const server = http.createServer(app);
const io = socketIo(server);
// const dbURI = 'mongoose.connect("mongodb+srv://nikulv:nikul123@cluster0.3sauc9h.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")';
const dbURI = 'mongodb+srv://nikulv:nikul123@cluster0.3sauc9h.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
 
mongoose.connect(dbURI, {
    // useNewUrlParser: true,
    // useUnifiedTopology: true
})
.then(() => {
    console.log('Connected to MongoDB');
})
.catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

app.set("view engine", "ejs");


app.use(require("express-session")({
    secret: "Rusty is a dog",
    resave: false,
    saveUninitialized: false
}));
 
app.use(passport.initialize());
app.use(passport.session());
 
app.use(cookieParser());

app.use(session({
    secret: "secretkey",
    saveUninitialized: true,
    resave: true
}));
 

// Set up static file serving
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Set view engine to ejs
app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));
app.set("views", __dirname + "/views");

const requireLogin = (req, res, next) => {
    if (req.session.user) {
      next(); // User is logged in, proceed to the next middleware/route handler
    } else {
      res.redirect('/'); // Redirect to login page if not logged in
    }
  };
// // Define a route to serve files

 
// Route to render register.ejs
app.get("/", (req, res) => {
    const message = req.session.message; 
    const error = req.session.error;
    req.session.message = null; 
    req.session.error = null; 
    res.render("login", {  message, error });
});
// Showing register form
app.get("/forgotpassword", function (req, res) {
    const message = req.session.message; 
    const error = req.session.error;
    req.session.message = null; 
    req.session.error = null; 
    res.render("forgotpassword", {  message, error });
});
app.post('/sendemail', route);



app.post('/login', route);
const formatDate = (date) => {
    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
};
// Route to serve dashboard
// app.get("/dashboard",async (req, res) => {
//     if (req.session.user) { 

//         const user = req.session.user; 
//         const message = req.session.message;
//         const error = req.session.error; 
 
//         req.session.message = null; 
//         req.session.error = null; 
//         const tripstatus = req.query.tripstatus; 
        
//         const { tripstartdate, tripenddate ,tripweek,tripmonth,tripyear} = req.query;
//         if (tripstartdate && tripenddate) {
//             tripss = await trip.find({
//                 $or: [
//                     { tripstartdate: { $gte: tripstartdate, $lte: tripenddate } },
//                     { tripenddate: { $gte: tripstartdate, $lte: tripenddate } }
//                 ]
//             });
//         } else if(tripweek){
//             const todayDate = new Date()
//             const startDayOfPrevWeek = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
//             const lastDayOfPrevWeek = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
//             tripss = await trip.find({
//                 $or: [
//                     { tripstartdate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } },
//                     { tripenddate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } }
//                 ]
//             });

//         }
//         else if(tripmonth){
//             const todayDate = new Date()
//             const startDayOfPrevmonth = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
//             const lastDayOfPrevmonth = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
//             tripss = await trip.find({
//                 $or: [
//                     { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
//                     { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
//                 ]
//             });
//         }
//         else if(tripyear){
//             const todayDate = new Date()
//             const startDayOfPrevyear = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
//             const lastDayOfPrevyear = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD')
//             tripss = await trip.find({
//                 $or: [
//                     { tripstartdate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } },
//                     { tripenddate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } }
//                 ]
//             });

//         }
//         else {
//             tripss = await trip.find();
//         }

//         if (tripstatus) {
//             trips = await trip.find({ tripstatus: tripstatus }).populate('drivername').populate('truckinfo')
//             .populate('trailerinfo').exec();
//         }else {
//             trips = await trip.find().populate('drivername').populate('truckinfo')
//             .populate('trailerinfo').exec();
//         }
//         // console.log(trips)

    

//         const plannedTripCount = tripss.filter(trip => trip.tripstatus == 0).length;
//         const ongoingTripCount = tripss.filter(trip => trip.tripstatus == 1).length;
//         const CompleteTripCount = tripss.filter(trip => trip.tripstatus == 2).length;
//         const totalTripCount = plannedTripCount + ongoingTripCount + CompleteTripCount;

//    // Calculate the total product rate for trips with tripstatus == 0
//    const PendingProductRate = tripss
//    .filter(trip => trip.tripstatus == 0)
//    .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);
   

   
//    // Calculate the total product rate for ongoing trip with tripstatus == 1
//    const ongoingProductRate = tripss
//    .filter(trip => trip.tripstatus == 1)
//    .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);

    
//    // Calculate the total product rate for deleverd with tripstatus == 2
//    const CompleteProductRate = tripss   
//    .filter(trip => trip.tripstatus == 2)
//    .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);


//    const totalProductRate  = PendingProductRate + ongoingProductRate + CompleteProductRate;
//   const { formattedTrips, filter } = req.session;
// console.lo
//   if (!formattedTrips) {
//     return res.redirect('/tripdata'); // Redirect if no data available
//   }
//         res.render("dashboard",{formattedTrips,filter,user,trips,tripstatus,formatDate,plannedTripCount,totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate,totalTripCount,CompleteTripCount,ongoingTripCount,message,error });
//     } else {
//         res.redirect("/"); // Redirect to login if user is not authenticated
//     }
// });

app.get('/dashboard/:id?', route);
app.get('/tripupdatesatus/:updatetripsatus=:status/:id', route);

app.get('/exporttriptabel/:id?', route);
app.get('/holdtrip/:id?', route);
app.get('/unholdtrip/:id?', route);
app.get('/canceltrip/:id?', route);


app.get("/creatorder", async  (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
        req.session.message = null; 
        req.session.error = null; 
        const driver = await Driver.find({ leave: 0 });
        const trailer = await Trailer.find();
        const truck = await Truck.find();
        const latestTrip = await trip.findOne().sort({ uniquetripid: -1 }).exec();
        let tripid = 1; // Default starting tripid

        if (latestTrip && latestTrip.uniquetripid) {
            tripid = parseInt(latestTrip.uniquetripid) + 1;
        }
        res.render("creatorder", { user,message,error,trailer,truck,driver,tripid});
    } else {
        res.redirect("/"); 
    }
});


app.get("/map", async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
        req.session.message = null; 
        req.session.error = null; 
        trips = await trip.find({ tripstatus: 1 }).populate('drivername').exec();;


        res.render("map", { user ,trips,message,error});
    } else {
        res.redirect("/"); 
    }
});

app.get("/testmap", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        
        res.render("testmap", { user });
    } else {
        res.redirect("/"); 
    }
});



app.get("/mapbox", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        
        res.render("mapbox", { user });
    } else {
        res.redirect("/"); 
    }
});



app.get('/getBikeLocation', (req, res) => {
    // Replace with logic to fetch and return bike's current location
    const location = {
      latitude: 21.1702 + Math.random() * 0.01,
      longitude: 72.8311 + Math.random() * 0.01
    };
    res.json(location);
  });
app.get("/client", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("client", { user });
    } else {
        res.redirect("/"); 
    }
});

app.get("/deliveries", async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
        req.session.message = null; 
        req.session.error = null; 
const trips = await trip.find({ tripstatus: 2 })
    .populate('drivername')
    .sort({ uniquetripid: -1 })  // Sort by tripenddate in descending order
    .exec();


        res.render("deliveries", { user ,trips,message,error});
    } else {
        res.redirect("/"); 
    }
});

// deleveries
app.get('/delettenderimg/:tripid/:tenderimgid', route);
app.post('/uploadtenderimg', route);
app.post('/uploadproof', route);
app.get('/deletdeliveryproof/:tripid/:deliveryproofid', route);

app.post('/uploadlumper', route);
app.get('/deletlumper/:tripid/:lumperid', route);

app.post('/uploadextradoc', route);
app.get('/deletextradoc/:tripid/:extradocid', route);

app.post('/uploadtripexpenses', route);
app.get('/delettripexpenses/:tripid/:tripexpensesid', route);
app.get('/downloadtenderimg/:id/:type', route);





app.get("/driver",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const driver = await Driver.find();
        const message = req.session.message;
        const error = req.session.error;
        req.session.message = null; // Clear session message
        req.session.error = null; 
        res.render("driver", { user, message, error,driver });
    } else {
        res.redirect("/"); 
    }
});
app.get("/financialdashboard", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("financialdashboard", { user });
    } else {
        res.redirect("/"); 
    }
});
app.get("/messages", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("messages", { user });
    } else {
        res.redirect("/"); 
    }
});
app.get("/notification", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("notification", { user });
    } else {
        res.redirect("/"); 
    }
});
app.get("/vehicles",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const truck = await Truck.find();
        const message = req.session.message;
        const error = req.session.error;
        req.session.message = null; // Clear session message
        req.session.error = null; 
        res.render("vehicles", { user, message, error,truck});
    } else {
        res.redirect("/"); 
    }
});


app.get("/user", async (req, res) => {
    if (req.session.user) {
        try {
        const user = req.session.user; 

            let users;
            const roll = req.query.role; // Extract role from query parameter
            if (roll) {
                users = await User.find({ roll: roll });
            } else {
                users = await User.find();
            }
            const message = req.session.message;
            const error = req.session.error;
            req.session.message = null; // Clear session message
            req.session.error = null; 
            res.render("user", { users,user, message, error, roll });
        } catch (err) {
            console.error('Error fetching users:', err);
            res.status(500).send('Internal Server Error');
        }
    } else {
        res.redirect("/");
    }
});
 

app.post('/adduser', route);
app.get('/deletuser/:id/:roll', route);
app.post('/updateuser', route);
app.post('/updatpassword', route);
app.get('/activeuser/:id/:roll', route);
app.get('/blockuser/:id/:roll', route);

app.post('/addorder', route);
app.get("/addtruck", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("addtruck", { user });
    } else {
        res.redirect("/"); 
    }
});
app.post('/creattruck', route);
app.get('/delettruck/:id', route);
app.get('/edittruck/:id', route);
app.get('/archivetruck/:id', route);
app.get('/unarchivetruck/:id', route);
app.get('/exporttruck/:id', route);
app.get("/truckarchive",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const truck = await Truck.find({ archive: 1 });
        const message = req.session.message;
            const error = req.session.error;
            req.session.message = null; // Clear session message
            req.session.error = null; 
        res.render("truckarchive", { user,truck,message, error});
    } else {
        res.redirect("/"); 
    }
});
app.post('/updatetruck', route);
app.get("/truck", (req, res) => { 
    if (req.session.user) {
        const user = req.session.user; 
        const edittruck= req.session.edittruck ;
        res.render("truck",{edittruck,user});
    } else {
        res.redirect("/"); 
    }
});

app.get("/trailer",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const trailer = await Trailer.find();
        const message = req.session.message;
        const error = req.session.error;
        req.session.message = null; // Clear session message
        req.session.error = null; 
        res.render("trailer", { user, message, error,trailer});
    } else {
        res.redirect("/"); 
    }
});

app.get("/addtrailer", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("addtrailer", { user });
    } else {
        res.redirect("/"); 
    }
});
app.post('/creattrailer', route);
app.get('/delettrailer/:id', route);
app.get('/archivetrailer/:id', route);
app.get('/unarchivetrailer/:id', route);
app.get('/edittrailer/:id', route);
app.post('/updatetrailer', route);
app.get('/exporttrailer/:id', route);
app.get('/exportdriver/:id', route);

app.get("/edittrailers", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const edittrailers= req.session.edittrailer ;
        res.render("edittrailers",{edittrailers,user});
    } else {
        res.redirect("/"); 
    }
});
app.get("/trailerarchive",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const trailer = await Trailer.find({ archive: 1 });
        const message = req.session.message;
            const error = req.session.error;
            req.session.message = null; // Clear session message
            req.session.error = null; 
        res.render("trailerarchive", { user,trailer,message, error});
    } else {
        res.redirect("/"); 
    }
});



app.get("/adddriver", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("adddriver", { user });
    } else {
        res.redirect("/"); 
    }
});
app.post('/creatdriver', route);
app.post('/updatdriverpassword', route);
app.get('/activedriver/:id', route);
app.get('/blockdriver/:id', route);
app.get('/deletdriver/:id', route);
app.get('/editdriver/:id', route);
app.post('/updatedriver', route);
app.get("/editdrivers", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const editdrivers= req.session.editdriver ;
        res.render("editdrivers",{editdrivers,user});
    } else {
        res.redirect("/"); 
    }
});

app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});




// api 
app.get('/tripdata/:filter?', route);
app.post('/driverlogin', route);
app.post('/pretrip', route);
app.post('/driverlocation', route);
app.post('/drivertrip', route);
app.get('/getliveletlong', route);
app.post('/driverpretrip', route);
const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 
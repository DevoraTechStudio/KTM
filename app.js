const express = require('express');
const http = require('http');
// const https = require('https');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const fs = require('fs');
const server = http.createServer(app);
// const io = new Server(server);
const io = new Server(server, {
    cors: {
        // origin: "http://3.144.221.56:3004/",  // You might want to specify a domain instead of "*"
        origin: [
            "https://ktm-logistics.com"  // For production with the domain
          ],
        methods: ["GET", "POST"],
        allowedHeaders: ["my-custom-header"],
        credentials: true
    }
});
global.io = io;


// const options = {
//     key: fs.readFileSync('ssl/mydomain.key'),
//     cert: fs.readFileSync('ssl/mydomain.crt'),
// };



const mongoose = require("mongoose");
const passport = require("passport");
const bodyParser = require("body-parser");

const LocalStrategy = require("passport-local"),
passportLocalMongoose = 
require("passport-local-mongoose");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const md5 = require('md5');
// const dbURI = 'mongodb+srv://nikulv:nikul123@cluster0.3sauc9h.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const dbURI = 'mongodb://3.144.221.56:3005/ktm';   
// mongoose.connect('mongodb://18.118.188.212:3005/myDatabase', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//   });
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


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true , limit: '1000gb'}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '1000gb' }));
app.use(bodyParser.json({ limit: '1000gb' }));

const route = require('./routes/route');    
const multer = require('multer');
const Driver = require("./model/Driver");
const Driverleaves = require("./model/Driverleave");
const moment = require('moment');
const User = require("./model/User");
const Truck = require("./model/Truck");
const Trailer = require('./model/Trailer');
const trip = require('./model/Order');
const Chat = require('./model/Chat');
const Clients = require('./model/Client');
const Notification = require('./model/Notifications');
const { chat } = require('./controllers/chatController');
const uploadfile = require('./controllers/funcation/uploadfile'); 
const jsonformate = require('./controllers/funcation/jsonformate');
const { fetchchat } = require('./controllers/chatController');
const { Client } = require('ssh2');
// const pdfpoppler = require('pdf-poppler');
const exec = require('child_process').exec;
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
 
// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Set view engine to EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
const requireLogin = (req, res, next) => {
    if (req.session.user) {
      next(); // User is logged in, proceed to the next middleware/route handler
    } else {
      res.redirect('/'); // Redirect to login page if not logged in
    }
  };

// Socket.IO event handlers

// io.on('connection', (socket) => {
//     console.log('A user connected');

//     // Listening for a custom event from the client
//     socket.on('chat message', (msg) => {
//         console.log('Message received: ' + msg);

//         // Send message back to all connected clients
//         io.emit('chat message', msg);
//     });

//     // Handle user disconnecting
//     socket.on('disconnect', () => {
//         console.log('A user disconnected');
//     });
// });



const onlineUsers = new Set(); 
io.on('connection', (socket) => 
    {
        socket.emit('updatetrip', {});
    console.log('A user connected');
    
    const userId = socket.handshake.query.userId; // Get userId from the query

    if (userId) {
        console.log('User is online:', userId);

        // Add the user to the online users set
        onlineUsers.add(userId);
        console.log('all online users:', onlineUsers);

        // Broadcast the new user's online status to all clients
        io.emit('user status', { userId, status: 'online' });

        // Emit the current online users to the newly connected client
        io.emit('all online users', Array.from(onlineUsers));
    }


    // Listen for 'private message' events from clients
    socket.on('private message', async (data) => {
        console.log("Private message received:", data);

        try {
            // Create mock req and res objects 
            const mockReq = { body: data };    
            const mockRes = {
                status: (code) => ({
                    send: (msg) => console.log(`Response: ${code} - ${msg}`)
                }),
                send: (msg) => console.log(`Response: ${msg}`)
            };

            // Call the chat controller function
            await chat(mockReq, mockRes);

            io.emit('private message', data); // Send back to the sender
            io.to(data.receiverId).emit('private message', data); 
            
        } catch (error) {
            console.error("Error in saving message:", error);
        }
        
    });
    socket.on('mark as read', async ({ senderId, receiverId }) => {
        await Chat.updateMany({ senderId, receiverId, read: false }, { $set: { read: true } });
    });
    
   

    socket.on('fetch history', async (data) => {
        try {
         

   

            const mockReq = { body: data };
            const mockRes = {
                status: (code) => ({
                    send: (msg) => {
                        if (code === 200) {
                            socket.emit('chat history', msg); // Send the fetched chat history back to the client
                        } else {
                            socket.emit('chat history error', { message: msg });
                        }
                    }
                }),
                send: (msg) => {
                    socket.emit('chat history error', { message: msg });
                }
            };
    
            // Call the fetchchat function with mock req and res
            await fetchchat(mockReq, mockRes);
    

        } catch (error) {
            console.error("Error in fetching chat history:", error);
            socket.emit('chat history error', { message: 'Failed to fetch chat history' });
        }
    });





    socket.on('disconnect', () => {
        console.log('A user disconnected');

      
        if (userId) {
            console.log('User is offline:', userId);

            // Remove the user from the online users set
            onlineUsers.delete(userId);

            // Broadcast the user's offline status to all clients
            io.emit('user status', { userId, status: 'offline' });
        }
    });



    socket.on('updatetrip', () => {
        console.log('Received update event:');
    });
});

// app.post('/chat', route);





const fields = [
    { name: 'tenderimg', maxCount: 1000000},
    { name: 'tendersheet', maxCount: 1000000},
    // Add more fields as needed
  ];
  const destinationpath = path.join(__dirname, 'uploads');
  
  const upload = uploadfile(fields,destinationpath);

// Endpoint to upload tender image
// Endpoint to upload tender image
app.post('/upload-tender-image', (req, res) => {
    upload(req, res, async function (err) {  // Mark this function as async
        if (err) {
            return res.status(500).json({ message: 'Image upload failed', error: err });
        }
        if (!req.files || (!req.files.tenderimg && !req.files.tendersheet)) {
            return res.status(400).json({ message: 'No files uploaded for tenderimg or tendersheet' });
        }

        console.log("Request",req.files);

        // Retrieve files and clientname from request
        const tenderFiles = req.files.tenderimg || []; // Array of tenderimg files
        const tenderSheets = req.files.tendersheet || []; // Array of tendersheet files
        const clientname = req.body.clientname;

 // Extract file names from the tenderFiles and tenderSheets
const tenderFileNames = tenderFiles.map(file => file.filename); // Extract filenames from tenderimg
const tenderSheetNames = tenderSheets.map(file => file.filename); // Extract filenames from tendersheet

try {
    // Log the file names for debugging
    console.log("Tender File Names:", tenderFileNames);
    console.log("Tender Sheet Names:", tenderSheetNames);
    const pdfFiles = tenderFileNames.filter(file => file.endsWith('.pdf'));
    const sheetpdfFiles = tenderSheetNames.filter(file => file.endsWith('.pdf'));
    let json;
    // Check if there are any PDF files to convert
    if (pdfFiles.length > 0 || sheetpdfFiles.length > 0) {
        // Call the function to convert PDF files to PNG
        const pdftoimg = await convertPdfToPngViaSSH(pdfFiles , clientname);
        const sheetpdftoimg = await convertPdfToPngViaSSH(sheetpdfFiles , []);
         json = await jsonformate(pdftoimg,sheetpdftoimg, clientname);  // Correct use of await inside async function
         

    // Log the converted file names
    console.log("Converted Image Names:", pdftoimg);
    }else{
            // Await the result of jsonformate function
             json = await jsonformate(tenderFileNames,tenderSheetNames, clientname);  // Correct use of await inside async function
    }
          
console.log('jason',json)
            // Respond with success message and file info
            res.json({
                message: 'Image uploaded successfully!',
                files: tenderFiles,
                jsondata: json 
            });
        } catch (error) {
            console.error('Error during JSON formatting:', error);
            res.status(500).json({ message: 'Error processing the image', error: error.message });
        }
    });
});
// convertPdfToPngViaSSH();
function convertPdfToPngViaSSH(filePaths ,clientname) {
    return new Promise((resolve, reject) => {
        const ssh = new Client();

        const privateKeypath = path.join(__dirname, 'document', 'ktmkey.pem');
        const host = '3.144.221.56';
        const port = 22;
        const username = 'ubuntu';
        const privateKey = fs.readFileSync(privateKeypath); // Reading the private key file

        const convertedFileNames = []; // Array to store the converted file names

        // Establish the SSH connection
        ssh.connect({
            host: host,
            port: port,
            username: username,
            privateKey: privateKey
        });

        ssh.on('ready', () => {
            console.log('SSH Connection established');

            // Handle all the PDF conversion tasks
            const conversionPromises = filePaths.map(pdfFilePath => {
                return new Promise((resolveConversion, rejectConversion) => {
                    const pdfFileName = path.basename(pdfFilePath, '.pdf');
                    const fileExtension = clientname === "tql" ? ".jpg" : ".jpeg";
                    const outputFilePath = `${pdfFileName}-${fileExtension}`;

                    console.log(`Running command for: ${pdfFilePath}`);
                    console.log(`outputpath: ${outputFilePath}`);

                    // Command to run the ImageMagick convert tool
                    const command = `
                        cd /var/www/html/ktm/uploads && \
                        echo "Current directory and files listed" && \
             convert -density 150 -background white -alpha remove -quality 90 ${pdfFilePath} ${outputFilePath}
                    `;

                    // Execute the command via SSH
                    ssh.exec(command, (err, stream) => {
                        if (err) {
                            console.error('Error executing command:', err);
                            rejectConversion(err);
                            return;
                        }

                        stream
                            .on('data', (data) => {
                                console.log('STDOUT:', data.toString());
                            })
                            .on('stderr', (data) => {
                                console.error('STDERR:', data.toString());
                            })
                            .on('close', (code) => {
                                if (code === 0) {
                        // Check how many files were created and push the generated file paths
                        const uploadsDir = path.join(__dirname, 'uploads');
                   
                       
                        // Get the list of files in the 'uploads' directory and filter them
                        const files = fs.readdirSync(uploadsDir).filter(file => 
                            file.startsWith(`${pdfFileName}-`) && file.endsWith(fileExtension)
                        );
                        console.log("Generated files:", files);  
                        // Check if files were generated
                        if (files.length > 0) {
                            // Loop through all the generated files and push to the array
                            if (clientname === "tql" || clientname  === "ruan") {
                                files.slice(0, 1).forEach(file => {
                                    convertedFileNames.push(file); // Push only one file for 'tql'
                                });
                            } else {
                                files.slice(0, 2).forEach(file => {
                                    convertedFileNames.push(file); // Push two files for other clients
                                });
                            }

                        } else {
                            console.error('No output files found!');
                            rejectConversion(new Error('No output files found.'));
                        }

                        resolveConversion();
                    } else {
                        console.error(`Command failed with exit code: ${code}`);
                        rejectConversion(new Error(`Command failed with exit code: ${code}`));  // Reject on failure
                    }
                            });
                    });
                });
            });

            // Wait for all conversions to finish
            Promise.all(conversionPromises)
                .then(() => {
                    console.log('All PDFs converted successfully');
                    ssh.end();  // Close the SSH connection after processing
                    resolve(convertedFileNames);  // Resolve the main promise with the list of converted files
                })
                .catch((error) => {
                    console.error('Error during PDF conversion:', error);
                    ssh.end();
                    reject(error);  // Reject if any conversion fails
                });
        });

        ssh.on('error', (err) => {
            console.error('SSH connection error:', err);
            reject(err);  // Reject if SSH connection fails
        });
    });
}



// const convertPdfToJpg = async (pdfPath, outputDir) => {
//     return new Promise((resolve, reject) => {
//         if (!pdfPath) {
//             console.error('PDF Path is undefined:', pdfPath); // Debugging line
//             reject(new Error('PDF Path is undefined'));
//             return;
//         }

//         // Ensure output directory exists
//         if (!fs.existsSync(outputDir)) {
//             console.log('Output directory does not exist. Creating:', outputDir);
//             fs.mkdirSync(outputDir, { recursive: true });
//         }

//         const outputPrefix = 'outputddddddd'; // Prefix for the converted files
//         const options = {
//             format: 'jpeg', // Convert to JPEG
//             out_dir: outputDir, // Save files in the uploads folder
//             out_prefix: outputPrefix, // Prefix for the output files
//             page: null, // Convert all pages
//         };

//         console.log('Converting PDF to JPG. PDF Path:', pdfPath, 'Output Directory:', outputDir);

//         // Convert the PDF
//         pdfpoppler
//             .convert(pdfPath, options)
//             .then(() => {
//                 // Construct the output file path for the first page
//                 const jpgPath = path.join(outputDir, `${outputPrefix}-1.jpg`); // -1.jpg is the default suffix for page 1
//                 const fileName = path.basename(jpgPath); // Extract file name from full path
                
//                 console.log('Conversion successful. JPG saved as:', fileName);

//                 // Resolve with the file name
//                 resolve(fileName);
//             })
//             .catch((err) => {
//                 console.error('Error during PDF conversion:', err);
//                 reject(err);
//             });
//     });
// };

// // Updated route
// app.post('/upload-tender-image', (req, res) => {
//     upload(req, res, async function (err) {
//         if (err) {
//             return res.status(500).json({ message: 'Image upload failed', error: err });
//         }
//         if (!req.files || (!req.files.tenderimg && !req.files.tendersheet)) {
//             return res.status(400).json({ message: 'No files uploaded for tenderimg or tendersheet' });
//         }

//         console.log("Request", req.files);

//         const tenderFiles = req.files.tenderimg || [];
//         const tenderSheets = req.files.tendersheet || [];
//         const clientname = req.body.clientname;

//         try {
//             let tenderImagePaths = [];
//             for (const file of tenderFiles) {
//                 if (file.mimetype === 'application/pdf') {
//                     const outputDir = path.resolve(__dirname, 'uploads'); // Folder to store the image
//                     const jpgPath = await convertPdfToJpg(file.path, outputDir);
//                     tenderImagePaths.push(jpgPath);
//                 } else {
//                     tenderImagePaths.push(file.filename); // If it's an image, just store the path
//                 }
//             }


//             let tendersheetPaths = [];
//             for (const file of tenderSheets) {
//                 if (file.mimetype === 'application/pdf') {
//                     const outputDir = path.resolve(__dirname, 'uploads'); // Folder to store the image
//                     const jpgPath = await convertPdfToJpg(file.path, outputDir);
//                     tendersheetPaths.push(jpgPath);
//                 } else {
//                     tendersheetPaths.push(file.filename); // If it's an image, just store the path
//                 }
//             }


//             // Simulate formatting JSON data
//             const json = await jsonformate(tenderImagePaths, tendersheetPaths, clientname);

//             console.log('json:', json);

//             res.json({
//                 message: 'Files uploaded and processed successfully!',
//                 tenderImages: tenderImagePaths,
//                 jsondata: json
//             });
//         } catch (error) {
//             console.error('Error during file processing:', error);
//             res.status(500).json({ message: 'Error processing the files', error: error.message });
//         }
//     });
// });
app.use(async (req, res, next) => {
    if (req.session.user) { // Check if the user is logged in
        try {
      

            const user = req.session.user; 

            // Fetch the notification count for the logged-in user
            const notificationCount = await Chat.countDocuments({
                receiverId: user._id,   // Match the receiver's ID
                type: 'mainchat',       // Match chat type
                read: false              // Only count chats that have not been read
            });

            // Fetch notifications for the logged-in user
            const notifications = await Notification.find({
                $or: [
                    { toid: user._id }, 
                    { toid: 'all' }
                ]
            })
            .sort({ createdAt: -1 });

            // Filter for unread notifications
            const unreadNotifications = notifications.filter(notification => notification.read === 'false');
            const unreadCount = unreadNotifications.length;

            // Get the total count of notifications
            const count = await Notification.countDocuments();

            // Function to format date to custom string
            const formatDateToCustomString = (date) => {
                const options = { year: 'numeric', month: 'short', day: 'numeric' };
                const formattedDate = date.toLocaleDateString('en-US', options).replace(/ /g, '');
                const hours = date.getHours();
                const minutes = String(date.getMinutes()).padStart(2, '0');
                const ampm = hours >= 12 ? 'PM' : 'AM';
                const formattedTime = `${hours % 12 || 12}:${minutes}${ampm}`;
                return `${formattedDate}.${formattedTime}`;
            };

            // Set response locals
            res.locals.formatDateToCustomString = formatDateToCustomString; 
            res.locals.notifications = notifications; 
            res.locals.unreadCount = unreadCount;
            res.locals.notificationCount = notificationCount; // Set notification count as a global variable

        } catch (err) {
            console.error('Error fetching notifications:', err);
            res.locals.notificationCount = 0; // Default to 0 if there's an error
            res.locals.notifications = []; // Default to an empty array if there's an error
            res.locals.unreadCount = 0; // Default to 0 if there's an error

        }
    } else {
        res.locals.notificationCount = 0; // Default to 0 if no user is logged in
        res.locals.notifications = []; // Default to an empty array if no user is logged in
        res.locals.unreadCount = 0; // Default to 0 if no user is logged in

    }
    next(); // Proceed to the next middleware or route handler
});


app.post('/notifications/read', async (req, res) => {
    try {
      // Assuming req.session.user holds the logged-in user's data
      const user = req.session.user;
  
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not authenticated' });
      }
  
      // Update the notifications to mark them as read
      await Notification.updateMany(
        {
          $or: [
            { toid: user._id },
            { toid: 'all' }
          ],
          read: false
        },
        { $set: { read: true } }
      );
  
      res.json({ success: true, message: 'Notifications marked as read' });
    } catch (err) {
      console.error('Error updating notifications:', err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });



  app.get('/notifications', async (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const skip = parseInt(req.query.skip) || 0;
    const user = req.session.user;
    try {
 
            const notifications = await Notification.find({
                $or: [
                    { toid: user._id }, 
                    { toid: 'all' }
                ]
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
            
        res.json({ notifications });
    } catch (error) {
        res.status(500).send("Error fetching notifications");
    }
});
  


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
app.post('/verfywebotp', route);



app.post('/login', route);
const formatDate = (date) => {
    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
};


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
        // const driver = await Driver.find({ leave: 0 , active :0 }).populate('trailerinfo');
// Step 2: Get driver IDs with active leaves
const currentDate = new Date();

const allLeaves = await Driverleaves.find({});

const driversOnLeave = allLeaves.filter(leave => {
  const startDate = new Date(leave.startdate);
  const endDate = new Date(leave.endtime);
  return startDate <= currentDate && endDate >= currentDate;
});

  
  // Extract driver IDs from the driversOnLeave documents
  const driverIdsOnLeave = driversOnLeave.map(leave => leave.driverid); // Assuming 'driverId' is the field storing the driver's reference
  
  // Step 2: Get drivers not on leave
  const driver = await Driver.find({
    _id: { $nin: driverIdsOnLeave } // Exclude drivers with active leaves
  }).populate('trailerinfo')
  .sort({ drivername: 1 }); // Populate trailer info
  
        const trailer = await Trailer.find();
        const clients = await Clients.aggregate([
            {
              $addFields: {
                lowerName: { $toLower: "$clientname" }, // Convert name to lowercase for sorting
              },
            },
            {
              $sort: { lowerName: 1 }, // Sort by lowercase name (A-Z)
            },
          ]);
        const truck = await Truck.find();

        // console.log("hello");
   
//         const latestTrip = await trip.find().sort({ uniquetripid: -1 }).limit(1).exec();
// //         let tripid = 1; // Default starting tripid
// // if (latestTrip.length > 0 && latestTrip[0].uniquetripid) {
// //     tripid = parseInt(latestTrip[0].uniquetripid) + 1;
// // }

// console.log('latestTrip', latestTrip);
        res.render("creatorder", { user,message,error,trailer,truck,driver,clients,jsonformate});
    } else {
        res.redirect("/"); 
    }
});
app.get('/edittrip/:id?', route);
app.get("/edittrips",async (req, res) => { 
    if (req.session.user) {
        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
        const edittrip= req.session.edittrip ;
        const driver = await Driver.find({ leave: 0 });
        const trailer = await Trailer.find();
        const clients = await Clients.find();
        const truck = await Truck.find();
      
        res.render("edittrips",{edittrip,user,message,error,trailer,truck,driver,clients});
    } else {
        res.redirect("/"); 
    }
});   
app.post('/updatetrip', route);


app.get("/map", async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
        req.session.message = null; 
        req.session.error = null; 
        trips = await trip.find({ tripstatus: 1 }).populate('drivername').populate('clientname').sort({ tripstartdate: -1 }).exec();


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

app.get("/testing", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        
        res.render("testing", { user });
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
app.get("/client", async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const message = req.session.message; 
        const error = req.session.error;
        req.session.message = null; 
        req.session.error = null; 
        const clients = await Clients.find();
        res.render("client", { user,message, error, clients});
    } else {
        res.redirect("/"); 
    }
});
app.post('/addclient', route);
app.get('/deletclient/:id', route);
app.post('/updateclient', route);
app.get("/creatclient", (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        res.render("creatclient", { user });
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
        const trips = await trip.find({ tripstatus: { $in: [1, 2] } })
        .populate('drivername').populate('clientname').sort({ tripstartdate: -1 })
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
app.get('/downloadtenderimg/:id/:type/:tripid', route);
app.post('/downloadinvoice', route);





app.get("/driver",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const driver = await Driver.find().populate('truckinfo')
        .populate('trailerinfo').exec();
 
        const message = req.session.message;
        const error = req.session.error;
        req.session.message = null; // Clear session message
        req.session.error = null; 
        const formatDate = (date) => {
            const d = new Date(date);
            const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
            const day = String(d.getDate()).padStart(2, '0');
            const year = d.getFullYear();
            
            return `${month}/${day}/${year}`;
        };
        res.render("driver", { user, message, error,driver,formatDate});
    } else {
        res.redirect("/"); 
    }
});
// app.get("/financialdashboard", (req, res) => {
//     if (req.session.user) {
//         const message = req.session.message;
//         const error = req.session.error;
//         const user = req.session.user; 
//         const driver= req.session.Driver ;
//         const inactiveDriversCounts= req.session.inactiveDriversCount ;
//         res.render("financialdashboard", { user ,driver ,message, error,inactiveDriversCounts});
//     } else {
//         res.redirect("/"); 
//     }
// });
app.get('/financialdashboard', route);

app.get("/messages", async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const type = req.query.type; 
        let chatuser; // Declare chatuser variable here

        // if (type === "manager") {
        //     chatuser = await User.find({ roll: "manager", _id: { $ne: user._id }  });
            
        // }else if (type === "admin") {
        //     chatuser = await User.find({ roll: "superadmin", _id: { $ne: user._id }  });
        // } else {
        //     chatuser = await Driver.find()
        //         .populate('truckinfo')
        //         .populate('trailerinfo')
        //         .exec();
        // }

            chatuser = await User.find({_id: { $ne: user._id }  });
            drivers = await Driver.find()
                .populate('truckinfo')
                .populate('trailerinfo')
                .exec();
       

        const message = req.session.message;
        const error = req.session.error;
        const chats = await Chat.find();
        // Clear session messages
        req.session.message = null; 
        req.session.error = null; 

        res.render("messages", { user, message, error, chatuser,type,chats,drivers });
    } else {
        res.redirect("/"); 
    }
});

app.get('/creatpassword', (req, res) => {
    // Access the email from the session
    const email = req.session.resetEmail;
  
    // If the email is not present, redirect to the forgot password page
    if (!email) {
      req.session.error = 'Invalid access. Please try again.';
      return res.redirect('/forgotpassword');
    }
    const message = req.session.message;
    const error = req.session.error;
    // Render the password creation page and pass the email
    res.render('creatpassword', { email,message, error, });
  });

  app.get('/otp', (req, res) => {
    // Access the email from the session
    const email = req.session.resetEmail;
  
    // If the email is not present, redirect to the forgot password page
    if (!email) {
      req.session.error = 'Invalid access. Please try again.';
      return res.redirect('/forgotpassword');
    }
    const message = req.session.message;
    const error = req.session.error;
    // Render the password creation page and pass the email
    res.render('otp', { email,message, error, });
  });


  app.post('/setnewpassword', route);
app.get("/vehicles",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const truck = await Truck.find();
        const message = req.session.message;
        const error = req.session.error;
        req.session.message = null; // Clear session message
        req.session.error = null; 
        const formatDate = (date) => {
            const d = new Date(date);
            const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
            const day = String(d.getDate()).padStart(2, '0');
            const year = d.getFullYear();
            
            return `${month}/${day}/${year}`;
        };
        res.render("vehicles", { user, message, error,truck,formatDate});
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
                users = await User.find({ roll: roll, _id: { $ne: user._id } });
            } else {
                users = await User.find({ _id: { $ne: user._id } });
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
        const formatDate = (date) => {
            const d = new Date(date);
            const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
            const day = String(d.getDate()).padStart(2, '0');
            const year = d.getFullYear();
            
            return `${month}/${day}/${year}`;
        };
        res.render("trailer", { user, message, error,trailer,formatDate});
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



app.get("/adddriver", async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const trailer = await Trailer.find();
        const truck = await Truck.find();
        res.render("adddriver", { user,trailer,truck});
    } else {
        res.redirect("/"); 
    }
});
// app.get("/jason", async (req, res) => {


//     json = jsonformate();
//         res.render("jason");
 
// });
app.post('/creatdriver', route);
app.post('/updatdriverpassword', route);
app.get('/activedriver/:id', route);
app.get('/blockdriver/:id', route);
app.get('/deletdriver/:id', route);
app.get('/editdriver/:id', route);
app.post('/updatedriver', route);
app.get("/editdrivers",async (req, res) => {
    if (req.session.user) {
        const user = req.session.user; 
        const editdrivers= req.session.editdriver ;
        const trailer = await Trailer.find();
          
          const truck = await Truck.find();
        res.render("editdrivers",{editdrivers,user,trailer,truck});
    } else {
        res.redirect("/"); 
    }
});

app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

app.get("/support", (req, res) => {
    const currentYear = new Date().getFullYear();
    res.render("support", { year: currentYear });
});
app.get("/marketing", (req, res) => {
    const currentYear = new Date().getFullYear();
    res.render("marketing", { year: currentYear });
});

app.get("/privacypolicy", (req, res) => {
    const currentYear = new Date().getFullYear();
    res.render("privacypolicy", { year: currentYear });
});

// api 
app.get('/tripdata/:filter?', route);
app.get('/clientincome/:filter?', route);
app.get('/analytics/:filter?', route);
app.post('/driverlogin', route);
app.post('/pretrip', route);
app.post('/driverlocation', route);
app.post('/drivertrip', route);
app.get('/getliveletlong', route);
app.post('/driverpretrip', route);
app.post('/chat', route);
app.post('/drivercurrenttrip', route);
app.post('/drivercompletetrip', route);
app.post('/proofofdelivery', route);
app.post('/cancelstop', route);
app.post('/expense', route);
app.post('/deliverydocument', route);
app.post('/deliverydocumentdelet', route);
app.post('/leave', route);
app.post('/chatlist', route);
app.post('/financial', route);
app.post('/confirmemail', route);
app.post('/verifyotp', route);
app.post('/createnewpassword', route);
app.post('/notifactionapi', route);
app.post('/updateapi', route);
app.post('/driverproofupload', route);



// const serverip = https.createServer(options, app);

server.listen(3004, () => {
    console.log('Server running on port 3004');
});

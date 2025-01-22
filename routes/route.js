const express = require('express');
const router = express.Router();

const { createUser,deletuser,updateuser ,updatpassword,blockuser,activeuser} = require('../controllers/userController');
const { checklogin,sendemail ,setnewpassword,verfywebotp} = require('../controllers/loginController');
const { addorder,exporttriptabel,holdtrip,unholdtrip,canceltrip,edittrip,updatetrip} = require('../controllers/orderController');
const { creattruck,delettruck,edittruck,updatetruck,archivetruck,unarchivetruck,exporttruck} = require('../controllers/truckController');
const { creattrailer ,delettrailer,archivetrailer,unarchivetrailer,edittrailer,updatetrailer,exporttrailer} = require('../controllers/trailerController');
const { creatdriver,activedriver,blockdriver,deletdriver,updatdriverpassword,editdriver,updatedriver,exportdriver} = require('../controllers/driverController');
const { dashboard,tripupdatesatus} = require('../controllers/dashboardController');
const { chat} = require('../controllers/chatController');
const { addclient,deletclient,updateclient} = require('../controllers/clientController');
const { financialdashboard} = require('../controllers/financialdashboardController');
const { delettenderimg,uploadtenderimg,uploadproof,deletdeliveryproof,deletextradoc,uploadextradoc,deletlumper,uploadlumper,delettripexpenses,uploadtripexpenses,downloadtenderimg,downloadinvoice} = require('../controllers/deliveriesController');



// api 
const {tripdata} = require('../api/tripdata');
const {clientincome} = require('../api/clientincome');
const {analytics} = require('../api/analytics');
const {driverlogin} = require('../api/login');
const {pretrip} = require('../api/pretrip');
const {driverlocations} = require('../api/driverlocation');
const {drivertrip} = require('../api/drivertrip');
const {getliveletlong} = require('../api/getliveletlong');
const {driverpretrip} = require('../api/driverpretrip');
const {drivercurrenttrip} = require('../api/drivercurrenttrip');
const {drivercompletetrip} = require('../api/drivercompletetrip');
const {proofofdelivery,cancelstop} = require('../api/proofofdelivery');
const {expense} = require('../api/expense');
const {deliverydocument} = require('../api/deliverydocument');
const {deliverydocumentdelet} = require('../api/deliverydocumentdelet');
const {leave} = require('../api/leave');
const {chatlist} = require('../api/chatlist');
const {financial} = require('../api/financial');
const {confirmemail,createnewpassword,verifyotp} = require('../api/createnewpassword');
const {notifactionapi} = require('../api/notifactionapi');
const {updateapi} = require('../api/updateapi');
const {driverproofupload} = require('../api/driverapi');


// dashboard 
router.get('/dashboard/:id?', dashboard);
router.get('/tripupdatesatus/:updatetripsatus=:status/:id', tripupdatesatus);


// Route for creating a new user
router.post('/adduser', createUser);
router.post('/setnewpassword', setnewpassword);
router.post('/sendemail', sendemail);
router.post('/verfywebotp', verfywebotp);
router.post('/login', checklogin);
router.post('/addorder', addorder);
router.get('/deletuser/:id/:roll', deletuser);
router.get('/activeuser/:id/:roll', activeuser);
router.get('/blockuser/:id/:roll', blockuser);
router.post('/updateuser', updateuser); 
router.post('/updatpassword', updatpassword);
router.get('/exporttriptabel/:id?', exporttriptabel);
router.get('/holdtrip/:id?', holdtrip);
router.get('/unholdtrip/:id?', unholdtrip); 
router.get('/canceltrip/:id?', canceltrip);


// edit trip 
router.get('/edittrip/:id?', edittrip);
router.post('/updatetrip', updatetrip); 



// truck 

router.post('/creattruck', creattruck); 
router.get('/delettruck/:id', delettruck);
router.get('/edittruck/:id', edittruck);
router.get('/archivetruck/:id', archivetruck);
router.get('/unarchivetruck/:id', unarchivetruck);
router.post('/updatetruck', updatetruck);
router.get('/exporttruck/:id', exporttruck);

// Trailer 


router.post('/creattrailer', creattrailer);
router.get('/delettrailer/:id', delettrailer);
router.get('/archivetrailer/:id', archivetrailer);
router.get('/unarchivetrailer/:id', unarchivetrailer);
router.get('/edittrailer/:id', edittrailer);
router.post('/updatetrailer', updatetrailer);
router.get('/exporttrailer/:id', exporttrailer);


// Driver
router.post('/creatdriver', creatdriver);
router.post('/updatdriverpassword', updatdriverpassword);
router.get('/blockdriver/:id', blockdriver);
router.get('/activedriver/:id', activedriver);
router.get('/deletdriver/:id', deletdriver);
router.get('/editdriver/:id', editdriver);
router.post('/updatedriver', updatedriver);
router.get('/exportdriver/:id', exportdriver);

// deleveries
router.get('/delettenderimg/:tripid/:tenderimgid', delettenderimg);
router.post('/uploadtenderimg', uploadtenderimg);
router.post('/uploadproof', uploadproof);
router.get('/deletdeliveryproof/:tripid/:deliveryproofid', deletdeliveryproof);

router.post('/uploadlumper', uploadlumper);
router.get('/deletlumper/:tripid/:lumperid', deletlumper);

router.post('/uploadextradoc', uploadextradoc);
router.get('/deletextradoc/:tripid/:extradocid', deletextradoc);
router.post('/uploadtripexpenses', uploadtripexpenses);
router.get('/delettripexpenses/:tripid/:tripexpensesid', delettripexpenses);
router.get('/downloadtenderimg/:id/:type/:tripid', downloadtenderimg);
router.post('/downloadinvoice', downloadinvoice);
router.post('/chat', chat);
   

// financialdeshboard 
router.get('/financialdashboard', financialdashboard);

//client
router.post('/addclient', addclient);
router.get('/deletclient/:id', deletclient);
router.post('/updateclient', updateclient);



// api 
router.get('/tripdata/:filter?', tripdata);
router.get('/clientincome/:filter?', clientincome);
router.get('/analytics/:filter?', analytics);
router.post('/driverlogin', driverlogin);
router.post('/pretrip', pretrip);
router.post('/driverlocation', driverlocations);
router.post('/drivertrip', drivertrip);
router.get('/getliveletlong', getliveletlong);
router.post('/driverpretrip', driverpretrip);
router.post('/drivercurrenttrip', drivercurrenttrip);
router.post('/drivercompletetrip', drivercompletetrip);
router.post('/proofofdelivery', proofofdelivery);
router.post('/cancelstop', cancelstop);
router.post('/expense', expense);
router.post('/deliverydocument', deliverydocument);
router.post('/deliverydocumentdelet', deliverydocumentdelet);
router.post('/leave', leave);
router.post('/chatlist', chatlist);
router.post('/financial', financial);
router.post('/confirmemail', confirmemail);
router.post('/verifyotp', verifyotp);
router.post('/createnewpassword', createnewpassword);
router.post('/notifactionapi', notifactionapi);
router.post('/updateapi', updateapi);
router.post('/driverproofupload', driverproofupload);


module.exports = router;
  
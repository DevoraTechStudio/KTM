const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const Client = require('../model/Client');


const financialdashboard = async (req, res) => {
    try {
        if (req.session.user) {
            const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
        req.session.message = null; 
        req.session.error = null; 

        const formatDate = (date) => {
            const d = new Date(date);
            const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
            const day = String(d.getDate()).padStart(2, '0');
            const year = d.getFullYear();
            
            return `${month}/${day}/${year}`;
        };

        // filter 
        const { tripstartdate, tripenddate ,tripweek,tripmonth,tripyear} = req.query;
        let twoDaysAgo = '' ;
        let pastweek = tripweek ;
        let pastmonth = tripmonth;
        let pastyear = tripyear;
        let inactiveDriversCount;
        const todayDate = new Date()
        // currunt month 
        const startOfMonth = moment(todayDate).startOf('month').format('YYYY-MM-DD');
        const endOfMonth = moment(todayDate).endOf('month').format('YYYY-MM-DD');
// last week 
        const startDayOfPrevWeek = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
        const lastDayOfPrevWeek = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
// last month
        const startDayOfPrevmonth = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
        const lastDayOfPrevmonth = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
// last year 
        const startDayOfPrevyear = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
        const lastDayOfPrevyear = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD') 

        if (tripstartdate && tripenddate) {
            const startDate = new Date(tripstartdate);
            const endDate = new Date(tripenddate);
            
            // Calculate the difference in milliseconds
            const differenceInMilliseconds = endDate - startDate;
            
            // Convert milliseconds to days
            const differenceInDays = Math.ceil(differenceInMilliseconds / (1000 * 60 * 60 * 24));
            
            // Calculate the date 2 days before the start date
            let twoDaysAgo = new Date(startDate.getTime() - (differenceInDays * 24 * 60 * 60 * 1000));

            const formatDate = (date) => {
                const d = new Date(date);
                const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
                const day = String(d.getDate()).padStart(2, '0');
                const year = d.getFullYear();
                
                return `${year}-${month}-${day}`;
            };
            const passtdatestart = formatDate(twoDaysAgo);

            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: passtdatestart, $lte: tripstartdate } },
                    { tripenddate: { $gte: passtdatestart, $lte: tripstartdate } }
                ]
            });

         
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: tripstartdate, $lte: tripenddate } },
                    { tripenddate: { $gte: tripstartdate, $lte: tripenddate } }
                ]
            });

            const drivers = await Driver.find({
                driverhiredate: { $gte: tripstartdate, $lte: tripenddate },
                active: 0
            });
            
            inactiveDriversCount = drivers.length;

        } else if(tripweek){
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } },
                    { tripenddate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } }
                ]
            });

            const drivers = await Driver.find({
                driverhiredate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek },
                active: 0
            });
            
            inactiveDriversCount = drivers.length;


            const prevweekstartday = moment(startDayOfPrevWeek).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
            const preweekendday = moment(lastDayOfPrevWeek).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
  
            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });

        }
        else if(tripmonth){
    
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
                    { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
                ]
            });
            const drivers = await Driver.find({
                driverhiredate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth },
                active: 0
            });
            
            inactiveDriversCount = drivers.length;

            const prevweekstartday = moment(startDayOfPrevmonth).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
            const preweekendday = moment(startDayOfPrevmonth).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });
        }
        else if(tripyear){

            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } },
                    { tripenddate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } }
                ]
            });
            const drivers = await Driver.find({
                driverhiredate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear },
                active: 0
            });
            
            inactiveDriversCount = drivers.length;

            const prevweekstartday = moment(startDayOfPrevyear).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
            const preweekendday = moment(startDayOfPrevyear).subtract(1, 'year').endOf('year').format('YYYY-MM-DD')

      
            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });
      
        }
        else {
            tripss = await trip.find(); 

            const drivers = await Driver.find({
                active: 0
            });
            
            inactiveDriversCount = drivers.length;
        }


    // count compelt trip income\
   const Completeincome = tripss   
   .filter(trip => trip.tripstatus == 2)
   .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);

   const totalExpense = tripss
   .filter(trip => trip.tripstatus == 2)
   .flatMap(trip => trip.tripexpenses)  // Flatten the array of stops
   .reduce((total, tripexpensess) => total + parseFloat(tripexpensess.expenseprice || 0), 0);  // Sum up the expenseprice

   const Profit = Completeincome - totalExpense;
// console.log(totalExpense);

//  ratio 
let tripData = [];
if (tripweek || tripmonth || tripyear || tripstartdate || tripenddate) {
  // Calculate ratios for filtered data
  const filtergetTripRatios = (trips) => {
    const completeTrips = trips
      .filter(trip => trip.tripstatus == 2)
      .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);
    return { completeTrips };
  };

  const filtercalculateRatio = (current, previous) => {
    return previous === 0 ? 0 : (current / previous) * 100;
  };

  const filtercompareRatios = (currentRatios, prevRatios) => {
    const ratios = {};
    ['completeTrips'].forEach(type => {
      ratios[type] = filtercalculateRatio(currentRatios[type], prevRatios[type]);
    });
    return ratios;
  };

  const filtercurrentRatios = filtergetTripRatios(tripss);
  const filterprevRatios = filtergetTripRatios(ratioprevdata);
  const filtertripRatios = filtercompareRatios(filtercurrentRatios, filterprevRatios);

  tripData = Object.keys(filtertripRatios).map(type => {
    const ratio = filtertripRatios[type].toFixed(2); // Format to 2 decimal places
    const formattedRatio = `${ratio}%`; // Format the ratio with percentage sign
    const ratiovalue = filtercurrentRatios[type] < filterprevRatios[type] ? 'Decrease' : 'Increase'; // Determine if it's a decrease or increase

    return {
      type: type,
      ratio: formattedRatio,
      value: ratiovalue
    };
  });

} else {
  // Calculate ratios for monthly data
  const currentMonthtripsratio = await trip.find({
    $or: [
      { tripstartdate: { $gte: startOfMonth, $lte: endOfMonth } },
      { tripenddate: { $gte: startOfMonth, $lte: endOfMonth } }
    ]
  });

  const PrevtripmonthCountratio = await trip.find({
    $or: [
      { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
      { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
    ]
  });

  const getTripRatios = (trips) => {
    const completeTrips = trips
      .filter(trip => trip.tripstatus == 2)
      .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);
    return { completeTrips };
  };

  const calculateRatio = (current, previous) => {
    return previous === 0 ? 0 : (current / previous) * 100;
  };

  const compareRatios = (currentRatios, prevRatios) => {
    const ratios = {};
    ['completeTrips'].forEach(type => {
      ratios[type] = calculateRatio(currentRatios[type], prevRatios[type]);
    });
    return ratios;
  };

  const currentMonthRatios = getTripRatios(currentMonthtripsratio);
  const prevMonthRatios = getTripRatios(PrevtripmonthCountratio);
  const tripRatios = compareRatios(currentMonthRatios, prevMonthRatios);

  tripData = Object.keys(tripRatios).map(type => {
    const ratio = tripRatios[type].toFixed(2); // Format to 2 decimal places
    const formattedRatio = `${ratio}%`; // Format the ratio with percentage sign
    const ratiovalue = currentMonthRatios[type] < prevMonthRatios[type] ? 'Decrease' : 'Increase'; // Determine if it's a decrease or increase

    return {
      type: type,
      ratio: formattedRatio,
      value: ratiovalue
    };
  });

//   console.log(tripData);
}


// get client income 

const clients = await Client.find(); // Fetch all clients
let tripsclient = []; // Initialize an array to store trips across clients

for (const client of clients) {
  // Fetch trips for the current client where tripstatus is 2
  const clientTrips = await trip.find({ clientname: client._id, tripstatus: 2 });

  if (clientTrips.length > 0) { // Check if there are trips
    // Calculate the total productRate for the client
    const totalProductRate = clientTrips.reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);

    tripsclient.push({
      clientName: client.clientname,
     clientcolor:client.color,
      totalProductRate: totalProductRate // Add total productRate to the client data
    });
    
  }
}
console.log(tripsclient);
            res.render("financialdashboard", {  user,  message, error, inactiveDriversCount ,Completeincome,totalExpense,tripData,twoDaysAgo,pastyear,pastmonth,pastweek,Profit,tripsclient});
        } else {
            res.redirect("/");
        }
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};

module.exports = {
    financialdashboard
};
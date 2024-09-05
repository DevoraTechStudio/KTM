const trip = require('../model/Order');
const moment = require('moment');
const Client = require('../model/Client');
const formatDate = (date) => {
    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
};

    const clientincome = async (req, res) => {
        const filter = req.query.filter;
        console.log('filter' , filter)
        let startDate, endDate;
  
        // Calculate date ranges based on the filter
        const todayDate = new Date();
        if (filter == 'lastweek') {
            startDate = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD');
            endDate = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD');
        } else if (filter == 'lastmonth') {
          console.log("everver");
  
            startDate = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD');
            endDate = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD');
        } else if (filter == 'lastyear') {
            startDate = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD');
            endDate = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD');
        } 
  
    // get client income 

const clients = await Client.find(); // Fetch all clients
let tripsclient = []; // Initialize an array to store trips across clients

for (const client of clients) {
  // Fetch trips for the current client where tripstatus is 2
  let clientTrips = [];

  if (filter && startDate && endDate) {
    // Fetch trips for the current client where tripstatus is 2 and within the date range
    clientTrips = await trip.find({
      clientname: client._id,
      tripstatus: 2,
      $or: [
        { tripstartdate: { $gte: startDate, $lte: endDate } },
        { tripenddate: { $gte: startDate, $lte: endDate } }
      ]
    });
  } else {
    clientTrips = await trip.find({
      clientname: client._id,
      tripstatus: 2
    });
  }

  console.log(clientTrips);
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
return res.json({ clients: tripsclient });
}


module.exports = {
    clientincome
  };

const moment = require('moment');

const Trip = require('../model/Order');
const formatDate = (date) => {
    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
};

const analytics = async (req, res) => {
    const filter = req.query.filter;
    let startDate, endDate;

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
    } else {
        startDate = moment(todayDate).startOf('year').format('YYYY-MM-DD');
        endDate = moment(todayDate).endOf('year').format('YYYY-MM-DD');
    }

    
    const Income = await fetchincome(startDate, endDate,filter); 
    console.log('IncomeIncome', Income)
    // const incomeformattedTrips = incomeTrips(trips); 
    
    // const formattedTrips = formatTrips(trips, filter,incomeformattedTrips); 

    // res.json({ formattedTrips, startDate, endDate });

} 


const fetchincome = async (startDate, endDate, filter) => {
    try {
        // Fetch trips based on the date range, trip status, and include 'productrate' field
        const trips = await Trip.find({
            $and: [
                {
                    $or: [
                        { tripstartdate: { $gte: startDate, $lte: endDate } },
                        { tripenddate: { $gte: startDate, $lte: endDate } }
                    ]
                },
                { tripstatus: 2 } // Filter trips with tripstatus 2
            ]
        }).select('productrate') // Ensure 'productrate' field is included
          .exec();

          const totalProductRate = trips.reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);

          return totalProductRate;
        
    } catch (err) {
        console.error('Error fetching trips:', err);
        return [];
    }
};

module.exports = {
    analytics
  };
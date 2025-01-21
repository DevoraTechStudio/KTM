// tripFunctions.js
const moment = require('moment');
const trip = require('../../model/Order'); // Adjust the path according to your project structure

const getDateRanges = (todayDate) => {
  return {
    currentMonth: { start: moment(todayDate).startOf('month'), end: moment(todayDate).endOf('month') },
    prevWeek: { start: moment(todayDate).subtract(1, 'week').startOf('week'), end: moment(todayDate).subtract(1, 'week').endOf('week') },
    prevMonth: { start: moment(todayDate).subtract(1, 'month').startOf('month'), end: moment(todayDate).subtract(1, 'month').endOf('month') },
    prevYear: { start: moment(todayDate).subtract(1, 'year').startOf('year'), end: moment(todayDate).subtract(1, 'year').endOf('year') }
  };
};

const getTripRatios = (trips) => {
  const plannedTrips = trips.filter(trip => trip.tripstatus == 0).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
  const ongoingTrips = trips.filter(trip => trip.tripstatus == 1).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
  const completeTrips = trips.filter(trip => trip.tripstatus == 2).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
  const totalTrips = plannedTrips + ongoingTrips + completeTrips;

  return { plannedTrips, ongoingTrips, completeTrips, totalTrips };
};

const calculateRatio = (current, previous) => {
  return previous === 0 ? 0 : (current / previous) * 100;
};

const compareRatios = (currentRatios, prevRatios) => {
  const ratios = {};
  ['plannedTrips', 'ongoingTrips', 'completeTrips', 'totalTrips'].forEach(type => {
    ratios[type] = calculateRatio(currentRatios[type], prevRatios[type]);
  });
  return ratios;
};

const getTripData = async (todayDate, tripstartdate, tripenddate, tripweek, tripmonth, tripyear) => {
  const dateRanges = getDateRanges(todayDate);

  let tripss;
  let ratioprevdata;

  // Handle filtering logic
  if (tripstartdate && tripenddate) {
    const startDate = new Date(tripstartdate);
    const endDate = new Date(tripenddate);
    const differenceInDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const passtdatestart = new Date(startDate.getTime() - (differenceInDays * 24 * 60 * 60 * 1000)).toISOString().split('T')[0];

    ratioprevdata = await trip.find({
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
  } else if (tripweek || tripmonth || tripyear) {
    let rangeKey = tripweek ? 'prevWeek' : tripmonth ? 'prevMonth' : 'prevYear';

    tripss = await trip.find({
      $or: [
        { tripstartdate: { $gte: dateRanges[rangeKey].start, $lte: dateRanges[rangeKey].end } },
        { tripenddate: { $gte: dateRanges[rangeKey].start, $lte: dateRanges[rangeKey].end } }
      ]
    });

    const prevRangeKey = moment(dateRanges[rangeKey].start).subtract(1, rangeKey).startOf(rangeKey).format('YYYY-MM-DD');
    const prevEndRangeKey = moment(dateRanges[rangeKey].start).subtract(1, rangeKey).endOf(rangeKey).format('YYYY-MM-DD');

    ratioprevdata = await trip.find({
      $or: [
        { tripstartdate: { $gte: prevRangeKey, $lte: prevEndRangeKey } },
        { tripenddate: { $gte: prevRangeKey, $lte: prevEndRangeKey } }
      ]
    });
  } else {
    tripss = await trip.find();
  }

  // Calculate trip counts
  const plannedTripCount = tripss.filter(trip => trip.tripstatus == 0).length;
  const ongoingTripCount = tripss.filter(trip => trip.tripstatus == 1).length;
  const CompleteTripCount = tripss.filter(trip => trip.tripstatus == 2).length;
  const totalTripCount = plannedTripCount + ongoingTripCount + CompleteTripCount;

  // Calculate product rates
  const PendingProductRate = tripss.filter(trip => trip.tripstatus == 0).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
  const ongoingProductRate = tripss.filter(trip => trip.tripstatus == 1).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
  const CompleteProductRate = tripss.filter(trip => trip.tripstatus == 2).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
  const totalProductRate = PendingProductRate + ongoingProductRate + CompleteProductRate;

  let tripData = [];
  if (tripweek || tripmonth || tripyear || tripstartdate || tripenddate) {
    const currentRatios = getTripRatios(tripss);
    const prevRatios = getTripRatios(ratioprevdata);
    const tripRatios = compareRatios(currentRatios, prevRatios);

    tripData = Object.keys(tripRatios).map(type => {
      const ratio = tripRatios[type].toFixed(2);
      const formattedRatio = `${ratio}%`;
      const ratiovalue = currentRatios[type] < prevRatios[type] ? 'Decrease' : 'Increase';

      return {
        type: type,
        ratio: formattedRatio,
        value: ratiovalue
      };
    });
  } else {
    const currentMonthtripsratio = await trip.find({

        $or: [
            { tripstartdate: { $gte: moment(dateRanges.currentMonth.start).toISOString(), $lte: moment(dateRanges.currentMonth.end).toISOString() } },
            { tripenddate: { $gte: moment(dateRanges.currentMonth.start).toISOString(), $lte: moment(dateRanges.currentMonth.end).toISOString() } }
          
      ]
    });
    console.log(dateRanges.currentMonth.start);

    const PrevtripmonthCountratio = await trip.find({
        $or: [
            { tripstartdate: { $gte: moment(dateRanges.prevMonth.start).toISOString(), $lte: moment(dateRanges.prevMonth.end).toISOString() } },
            { tripenddate: { $gte: moment(dateRanges.prevMonth.start).toISOString(), $lte: moment(dateRanges.prevMonth.end).toISOString() } }
          
      ]

    });

    const currentMonthRatios = getTripRatios(currentMonthtripsratio);
    console.log(currentMonthRatios);
    const prevMonthRatios = getTripRatios(PrevtripmonthCountratio);
    console.log(prevMonthRatios);

    const tripRatios = compareRatios(currentMonthRatios, prevMonthRatios);

    tripData = Object.keys(tripRatios).map(type => {
      const ratio = tripRatios[type].toFixed(2);
      const formattedRatio = `${ratio}%`;
      const ratiovalue = currentMonthRatios[type] < prevMonthRatios[type] ? 'Decrease' : 'Increase';

      return {
        type: type,
        ratio: formattedRatio,
        value: ratiovalue
      };
    });
  }

  return {
    tripData,
    plannedTripCount,
    ongoingTripCount,
    CompleteTripCount,
    totalTripCount,
    totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate
  };
};

module.exports = {
  getTripData
};



const axios = require('axios');

// Function to get distance between two locations using Google Distance Matrix API



async function getDistanceBetweenTwoStops(origin, destination) {
    const apiKey = 'AIzaSyBr-ImSqdhSxrsVBH9RTOdS4q2dZsWg9L8'; // Replace with your Google API Key
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin.latitude},${origin.longitude}&destinations=${destination.latitude},${destination.longitude}&key=${apiKey}`;

    try {
        const response = await axios.get(url);

        // Ensure the response contains valid data
        if (response.data.rows && response.data.rows[0].elements[0].status === 'OK') {
            const distance = response.data.rows[0].elements[0].distance.value; // Distance in meters
            return distance / 1000; // Return distance in kilometers
        } else {
            console.error('No valid distance data found.');
            return 0;
        }
    } catch (error) {
        console.error('Error fetching distance from Google:', error);
        throw error;
    }
}

module.exports = {
    getDistanceBetweenTwoStops
};
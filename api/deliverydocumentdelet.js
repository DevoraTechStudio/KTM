const trip = require('../model/Order');
const Driver = require('../model/Driver');
const base64Img = require('base64-img');
const { image } = require('pdfkit');

// check token
const deliverydocumentdelet = async (req, res) => {
    try{
        const { token, driverid, tripid,  docid , doctype} = req.body;
      


                // Verify the token
                const driver = await Driver.findOne({ _id : driverid });
                if (!driver) {
                    return res.status(200).json({ success: false, message: 'driver not found' });
                }
                if (token !== driver.verifytoken) {
                    return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
                }
// check trip
                const existingTrip = await trip.findOne({ _id: tripid });
                if (!existingTrip) {
                    return res.status(200).json({ success: false, message: 'Trip not found' });
                }


                    if(doctype =="tender"){

                        await trip.findByIdAndUpdate(
                            tripid,
                            { $pull: { tenderimg: { _id: docid } } },
                            { new: true }
                        );
                        return res.status(200).json({
                            success: true,
                            message: 'Img Delet Successfully ',
                        });
                    }

                    
                    if(doctype =="deliveryproof"){

                        await trip.findByIdAndUpdate(
                            tripid,
                            { $pull: { deliveryproof: { _id: docid } } },
                            { new: true }
                        );
                        return res.status(200).json({
                            success: true,
                            message: 'Img Delet Successfully ',
                        });
                    }

                    if(doctype =="lumperfee"){

                        await trip.findByIdAndUpdate(
                            tripid,
                            { $pull: { lumperfee: { _id: docid } } },
                            { new: true }
                        );
                        return res.status(200).json({
                            success: true,
                            message: 'Img Delet Successfully ',
                        });
                    }
                  

                    
                    if(doctype =="extradoc"){

                        await trip.findByIdAndUpdate(
                            tripid,
                            { $pull: { extradoc: { _id: docid } } },
                            { new: true }
                        );
                        return res.status(200).json({
                            success: true,
                            message: 'Img Delet Successfully ',
                        });
                    }

                    if(doctype =="tripexpenses"){

                        await trip.findByIdAndUpdate(
                            tripid,
                            { $pull: { tripexpenses: { _id: docid } } },
                            { new: true }
                        );
                        return res.status(200).json({
                            success: true,
                            message: 'Img Delet Successfully ',
                        });
                    }
      

}


 catch (updateError) {
    console.error(updateError);
    res.status(200).json({ success: false, message: 'Error updating trip', error: updateError });
}

}

module.exports = {
    deliverydocumentdelet,
};
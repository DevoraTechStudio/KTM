// const express = require('express');
// const path = require('path');
// const fs = require('fs');
// const pdf = require('pdf-poppler'); // Import pdf-poppler
// const uploadfile = require('./uploadfile'); 
// const jsonformate = require('./jsonformate'); 
// const app = express();

// // Function to convert PDF to images
// async function pdftoimg() {
//     const destinationPath = path.join(__dirname, '../../uploads'); // Use the file parameter
//     console.log(destinationPath);

 
//     const filePath = path.join(destinationPath, '66d6d3bebdc9c02787ab2af0_2024-09-04T04-44-09-525Z_proofofdelivery.pdf');
//     const options = {
//         format: 'jpg', // Output format
//         out_dir: destinationPath, // Output directory
//         out_prefix: path.basename(filePath, path.extname(filePath)), // Prefix for output files
//         quality: 100 // Quality of output images
//     };

//     try {
//         // Convert the PDF to images
//         await pdf.convert(filePath, options);
//         console.log('PDF converted to images successfully');
        
      
//         // Return the names of the generated images
//        // Return only the names of the generated images
//        const imageNames = fs.readdirSync(destinationPath).filter(file => 
//         file.startsWith(path.basename(filePath, path.extname(filePath))) && file.endsWith('.jpg') // Filter for .jpg files only
//     );

//     // Log the generated image names
//     console.log('Generated images:', imageNames);
    
//       const destinationpath = path.join(__dirname, '../uploads');
      
//       const uploads = uploadfile(imageNames,destinationpath);
// console.log('uploads', uploads);
//     const jason =jsonformate(imageNames)
        
//         return jason; // Return the image names

     
//     } catch (error) {
//         console.error('Error converting PDF:', error);
//         throw error; // Propagate the error
//     }




// Export the pdftoimg function
// pdftoimg();
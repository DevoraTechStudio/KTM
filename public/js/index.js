
// load more 


// // sidebar
// $(document).ready(function() {
//   $('#tab-container .tabel-contaent-list ').click(function(event) {
//     event.preventDefault();
    
//     // Remove active class from all divs
//     $('#tab-container .tabel-contaent-list').removeClass('sidbaractive');
    
//     // Add active class to the parent div of the clicked link
//     $(this).parent().addClass('sidbaractive');
//   });
// });
// sidebar js
const body = document.querySelector("body"),
  sidebar = document.querySelector(".sidebar"),
  toggle = document.querySelector(".toggle"),
  modeSwitch = document.querySelector(".toggle-switch"), 
  modeText = document.querySelector(".mode-text"),
  searchBtn = document.querySelector(".search-bar");

modeSwitch.addEventListener("click", () => {
  body.classList.toggle("dark");
  //   document.querySelector(".mode-text").innertext=""

  if (body.classList.contains("dark")) {
    modeText.innerText = " Light Mode ";
  } else modeText.innerText = " Dark Mode ";
});

toggle.addEventListener("click", () => {
  sidebar.classList.toggle("close");
});

$(document).ready(function(){
  $(".toggle").click(function(){
    $(".dashboard-width").toggleClass("widthdispay");
  });
});
$(document).ready(function(){
  $(".mainfilter").click(function(){
    $("#filter1").toggleClass("display");
  });
});
$(document).ready(function(){
  $(".chartfilter").click(function(){
    $("#chartfilter").toggleClass("display");
  });
});
$(document).ready(function(){
  $("#filtersearch").click(function(){
    $(".filter-display").toggleClass("display");
    $(".map-display").toggleClass("display");
  });
});



// logout

document.getElementById('logout-link').addEventListener('click', function(event) {
  event.preventDefault(); // Prevent the default action (navigation)
  var confirmation = confirm('Are you sure you want to log out?');
  if (confirmation) {
      window.location.href = '/logout'; // Redirect to the logout URL
  }
});
// Action btn


$(document).ready(function(){
  $(".actionellipsis").click(function(){
    var id = $(this).attr("actionid"); // Get the actionid attribute of the clicked element
    $("#" + id).toggleClass("display"); // Toggle class on elements with matching id
  });
});




$(document).ready(function(){
  $(".docview").click(function(){
    var rid = $(this).attr("docid"); // Get the actionid attribute of the clicked element
    // console.log(id);
    $("#" + rid).toggleClass("display"); // Toggle class on elements with matching id
  });
});



document.addEventListener("DOMContentLoaded", function() {
  // Hide all elements with the class 'auto-hide' after 30 seconds
  const autoHideAlerts = document.querySelectorAll('.auto-hide');
  autoHideAlerts.forEach(alert => {
    setTimeout(() => {
      alert.style.display = 'none';
    }, 10000); // 30000 milliseconds = 30 seconds
  });
});

// password eye hide and shoe 


$(".toggle-password").click(function() {
  $(this).toggleClass("ri-eye-off-line");
  input = $(this).parent().find("input");
  if (input.attr("type") == "password") {
      input.attr("type", "text");
  } else {
      input.attr("type", "password");
  }
});

// owl careosel 
 $(function() {
    // Owl Carousel
    var owl = $(".owl-carousel");
    owl.owlCarousel({ 
      items: 1,
      margin: 10,
      loop: true,
      nav: false,
      dots: true,
      autoplay:true,
      autoplayTimeout:2000,
      autoplayHoverPause:true,
      


    });
  });

// chart
// tbael paginatiom
$(document).ready(function() {
  $('#driversTable').DataTable({
      "pageLength": 12 // Set the number of records per page
  });
});

document.addEventListener("DOMContentLoaded", function() {
  // Find the "Next" button by its ID
  var nextButton = document.getElementById("driversTable_next");
  
  // Replace the innerHTML with the '>' character
      nextButton.innerHTML = '>';
  
});
document.addEventListener('DOMContentLoaded', function() {
  fetch('/tripdata')
    .then(response => response.json())
    .then(data => {
      const { formattedTrips, startDate, endDate,filter } = data;
      let categories = [];

      if (filter === 'lastweek') {
        const start = moment(startDate);
        const end = moment(endDate);
        while (start <= end) {
          categories.push(start.format('YYYY-MM-DD'));
          start.add(1, 'days');
        }
      } else if (filter === 'lastmonth' || filter === 'lastyear') {
        const start = moment(startDate);
        const end = moment(endDate);
        while (start <= end) {
          categories.push(start.format('YYYY-MM-DD'));
          start.add(1, 'days');
        }
      } else {
        categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      }
      var options = {
        series: [{
          name: 'Ongoing Orders',
          data: data.ongoingOrders
        }, {
          name: 'Pending Orders',
          data: data.pendingOrders
        }, {
          name: 'Complete Orders',
          data: data.completeOrders
        }, {
          name: 'Total Orders',
          data: data.totalOrders
        }],
        chart: {
          height: 350,
          type: 'area'
        },
        colors: ['rgba(51, 129, 196, 1)', 'rgba(77, 152, 207, 1)', 'rgba(102, 169, 212, 1)', 'rgba(153, 197, 225, 1)'],
        dataLabels: {
          enabled: false
        },
        stroke: {
          curve: 'smooth',
          width: 3 // Adjust the thickness of the lines
        },
        xaxis: {
          type: 'category',
          categories: categories
        },
        tooltip: {
          x: {
            format: 'MMM' // Display month name in the tooltip
          }
        }
      };

      var chart = new ApexCharts(document.querySelector("#chart"), options);
      chart.render();
    })
    .catch(error => console.error('Error fetching data:', error));
});







// document.addEventListener('DOMContentLoaded', function() {
//   fetch('/tripdata')
//     .then(response => response.json())
//     .then(data => {
//       var options = {
//         series: [{
//           name: 'Ongoing Orders',
//           data: data.ongoingOrders
//         }, {
//           name: 'Pending Orders',
//           data: data.pendingOrders
//         }, {
//           name: 'Complete Orders',
//           data: data.completeOrders
//         }, {
//           name: 'Total Orders',
//           data: data.totalOrders
//         }],
//         chart: {
//           type: 'bar',
//           height: 360,
//           stacked: true,
//           stackType: '100%'
//         },
//         plotOptions: {
//           bar: {
//             borderRadius: 5, // Set the border radius
//             columnWidth: '50%' // Set the bar width
//           }
//         },
//         colors: ['rgba(117, 162, 191, 1)', 'rgba(70, 118, 156, 1)', 'rgba(48, 95, 139, 1)', 'rgba(22, 73, 123, 1)'],
//         responsive: [{
//           breakpoint: 480,
//           options: {
//             legend: {
//               position: 'bottom',
//               offsetX: -10,
//               offsetY: 0
//             }
//           }
//         }],
//         xaxis: {
//           categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
//         },
//         fill: {
//           opacity: 1
//         },
//         legend: {
//           position: 'right',
//           offsetX: 0,
//           offsetY: 40
//         },
//       };

//       var chart = new ApexCharts(document.querySelector("#chart"), options);
//       chart.render();
//     })
//     .catch(error => console.error('Error fetching data:', error));
// });




// tabel search 
$(document).ready(function() {
  // Initialize DataTables
  var table = $('#driversTable').DataTable();
  
  // Bind the custom search box input event
  $('#customSearchBox').on('keyup', function() {
      table.search(this.value).draw();
  });
});

// password eye hide and shoe 
// $('#exampleModal').on('show.bs.modal', function () {
//   $('.modal-backdrop').remove(); // Remove the default backdrop
//   $('<div class="custom-backdrop"></div>').appendTo(document.body); // Add custom backdrop
// });

// $('#exampleModal').on('hidden.bs.modal', function () {
//   $('.custom-backdrop').remove(); // Remove custom backdrop
// });

 
// genrat pdf thumbnail
  // Set the workerSrc for pdf.js





    function truncateString(str, maxLength, keepStart = 5, keepEnd =6) {
    if (str.length <= maxLength) {
        return str;
    }
    
    const start = str.slice(0, keepStart);
    const end = str.slice(-keepEnd);
    return `${start}...${end}`;

  
}






// const attachmentIcon = document.querySelector('.input-icon');
// const fileInput = document.querySelector('.form-file-input');

// // Add an event listener to the attachment icon
// attachmentIcon.addEventListener('click', function () {
//     // Trigger a click on the file input element
//     fileInput.click();
// });

// $(".toggle-password").click(function() {
//   $(this).toggleClass("ri-eye-off-line");
//   input = $(this).parent().find("input");
//   if (input.attr("type") == "password") {
//       input.attr("type", "text");
//   } else {
//       input.attr("type", "password");
//   }
// });

// script.js
// document.addEventListener("DOMContentLoaded", function() {
//   // Simulate data loading with a timeout
//   setTimeout(function() {
//       // // Hide loader and show content
//       document.getElementById('loader').style.display = 'none';
//       // document.getElementById('content').style.display = 'block';
//   }, 3000); // Adjust this timeout according to your data loading time
// });


window.onload = function() {
  // Function to hide the loader and show the content
  function hideLoaderAndShowContent() {
      const loader = document.getElementById('loader');
      const content = document.getElementById('content');
      
      if (loader) {
          loader.style.display = 'none'; // Hide loader
      }
      if (content) {
          content.style.display = 'block'; // Show content
      }
  }

  hideLoaderAndShowContent(); // Call the function to hide loader
};

document.addEventListener('DOMContentLoaded', function() {
  const form = document.querySelector('.submitform');
  const loader = document.getElementById('loader'); 
  const links = document.querySelectorAll('a');
  const content = document.getElementById('content');
  let loaderTimeout;

  // Show loader on form submission
  if (form) {
    form.addEventListener('submit', function() {
        if (loader) {
            loader.style.display = 'inline-flex'; // Show loader
        }
        if (content) {
            content.style.display = 'none'; // Hide content
        }
    });
  }

  // Show loader when a link is clicked
  links.forEach(function(link) {
    link.addEventListener('click', function(event) {
        // Check if the link is navigating to a different page
        const href = link.getAttribute('href'); 
        if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
            if (loader) {
                loader.style.display = 'inline-flex'; // Show loader
            }
            if (content) {
                content.style.display = 'none'; // Hide content
            }

            // Set a timeout to remove the loader after 10 seconds if the page hasn't loaded
            loaderTimeout = setTimeout(function() {
                if (loader) {
                    loader.style.display = 'none'; // Hide loader if still showing
                }
            }, 10000); // 10 seconds
        }
    });
  });
});

// Clear loader timeout when the page has finished loading
window.addEventListener('load', function() {
  if (loaderTimeout) {
    clearTimeout(loaderTimeout); // Clear timeout if the page loads before 10 seconds
  }
});

document.addEventListener('DOMContentLoaded', function() {
  const togglePasswordButtons = document.querySelectorAll('.toggle-password');
  
  togglePasswordButtons.forEach(togglePassword => {
    togglePassword.addEventListener('click', function() {
      const passwordField = this.previousElementSibling; // Assuming the toggle button is next to the password field
      
      // Toggle the type attribute
      const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordField.setAttribute('type', type);

      // Toggle the eye icon (optional)
      this.classList.toggle('ri-eye-off-line'); // Example of icon toggling
      this.classList.toggle('ri-eye-line');
    });
  });
});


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
    $(".bottom-content").toggleClass("close");
  });
});


$(document).ready(function(){
  $(".mainfilter").click(function(){
    $("#filter1").removeClass("display");
  });

  $(".actionfilterbtn").click(function(){
    $("#filter1").addClass("display");
  });
});
$(document).ready(function(){
  $(".chartfilter").click(function(){
    $("#chartfilter").removeClass("display");
  });

  $(".actionfilterbtn").click(function(){
    $("#chartfilter").addClass("display");
  });
});


$(document).ready(function(){
  $("#filtersearch").click(function(){
    $(".filter-display").removeClass("display");
    $(".map-display").toggleClass("display");
  });
  $(".actionfilterbtn").click(function(){
    $("#filtersearch").addClass("display");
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








// tabel search 
$(document).ready(function() {
  // Initialize DataTables
  var table = $('#driversTable').DataTable();
  
  // Bind the custom search box input event
  $('#customSearchBox').on('keyup', function() {
      table.search(this.value).draw();
  });
});



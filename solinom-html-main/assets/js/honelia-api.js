(function ($) {
  "use strict";

  // ============================================================
  // 1. CONFIGURATION
  // ============================================================
  var HONELIA = {
    BASE_URL: "https://aromatic-lemming-394.eu-west-1.convex.site/api/v1",
    API_KEY: "pk_live_27d7f4a8e74679ad95eadc089609e199",
  };

  var _cache = {};

  // ============================================================
  // 2. API CLIENT
  // ============================================================
  function api(endpoint, method, data) {
    var url = HONELIA.BASE_URL + endpoint;
    method = method || "GET";
    var cacheKey = method + ":" + url + (data ? JSON.stringify(data) : "");

    if (method === "GET" && _cache[cacheKey]) {
      return $.Deferred().resolve(_cache[cacheKey]).promise();
    }

    return $.ajax({
      url: url,
      method: method,
      headers: { "X-Api-Key": HONELIA.API_KEY },
      contentType: "application/json",
      data: method === "GET" ? data : JSON.stringify(data),
    }).done(function (resp) {
      if (method === "GET") {
        _cache[cacheKey] = resp;
      }
    });
  }

  // ============================================================
  // 3. HELPERS
  // ============================================================
  function formatPrice(amount, currency) {
    currency = currency || "XAF";
    if (currency === "XAF") {
      return amount.toLocaleString("fr-FR") + " FCFA";
    }
    return "$" + amount.toLocaleString();
  }

  function generateStars(rating, max) {
    max = max || 5;
    var html = "";
    for (var i = 0; i < max; i++) {
      if (i < rating) {
        html += '<i class="icon-star1"></i>';
      } else {
        html += '<i class="icon-star1" style="opacity:0.3"></i>';
      }
    }
    return html;
  }

  function getAmenityLabel(key) {
    var labels = {
      wifi: "WiFi",
      ac: "Climatisation",
      tv: "TV",
      tv_cable: "TV Cable",
      parking: "Parking",
      parking_free: "Parking Gratuit",
      pool: "Piscine",
      restaurant: "Restaurant",
      spa: "Spa",
      bar: "Bar",
      gym: "Salle de Sport",
      minibar: "Minibar",
      safe: "Coffre-fort",
      balcony: "Balcon",
      terrace: "Terrasse",
      bathtub: "Baignoire",
      shower: "Douche",
      hairdryer: "S\u00e8che-cheveux",
      iron: "Fer \u00e0 repasser",
      desk: "Bureau",
      bathrobe: "Peignoir",
      kettle: "Bouilloire",
      telephone: "T\u00e9l\u00e9phone",
      soundproof: "Insonorisation",
      blackout_curtains: "Rideaux occultants",
      garden_view: "Vue jardin",
      sea_view: "Vue mer",
      city_view: "Vue ville",
      pool_view: "Vue piscine",
      private_bathroom: "Salle de bain priv\u00e9e",
      toiletries: "Articles de toilette",
      alarm_clock: "R\u00e9veil",
      wardrobe: "Armoire",
      interconnecting: "Chambres communicantes",
      shuttle: "Navette",
      business_center: "Centre d'affaires",
    };
    return labels[key] || key;
  }

  function getBedLabel(type) {
    var labels = {
      single: "Lit simple",
      double: "Lit double",
      queen: "Lit Queen",
      king: "Lit King",
      twin: "Lits jumeaux",
      bunk: "Lits superpos\u00e9s",
    };
    return labels[type] || type;
  }

  function showToast(message, type) {
    type = type || "success";
    var $toast = $(
      '<div class="honelia-toast honelia-toast--' +
        type +
        '">' +
        message +
        "</div>"
    );
    $("body").append($toast);
    setTimeout(function () {
      $toast.addClass("honelia-toast--visible");
    }, 10);
    setTimeout(function () {
      $toast.removeClass("honelia-toast--visible");
      setTimeout(function () {
        $toast.remove();
      }, 300);
    }, 4000);
  }

  // ============================================================
  // 4. GLOBAL INJECTIONS (ALL PAGES)
  // ============================================================
  function injectHotelInfo(hotel) {
    if (!hotel) return;

    // Title
    var hotelName = hotel.name || "Hotel";
    $("title").each(function () {
      var t = $(this).text();
      $(this).text(t.replace(/Solinom/gi, hotelName));
    });

    // Logo
    if (hotel.logo) {
      $(".main-header__logo img").attr("src", hotel.logo);
      $(".logo-box img").attr("src", hotel.logo);
      $(".main-footer__logo img").attr("src", hotel.logo);
    }

    // Topbar
    var address =
      (hotel.address && hotel.address.street ? hotel.address.street + ", " : "") +
      (hotel.address && hotel.address.city ? hotel.address.city : "") +
      (hotel.address && hotel.address.country ? ", " + hotel.address.country : "");
    if (address) {
      $(".topbar-three__info__location").text(address);
    }

    // Topbar email
    if (hotel.email) {
      $(".topbar-three__info .icon-envelope")
        .closest(".topbar-three__info__item")
        .find(".topbar-three__info__contact")
        .text(hotel.email)
        .attr("href", "mailto:" + hotel.email);
    }

    // Topbar phone
    if (hotel.phone) {
      $(".topbar-three__info .icon-call")
        .closest(".topbar-three__info__item")
        .find(".topbar-three__info__contact")
        .text(hotel.phone)
        .attr("href", "tel:" + hotel.phone);
    }

    // Header phone
    if (hotel.phone) {
      $(".main-header__right__call__title")
        .text(hotel.phone)
        .attr("href", "tel:" + hotel.phone);
      $(".main-header__right__call__subtitle").text("Appelez-nous");
    }

    // Footer
    if (address) {
      $(".footer-widget--contact .icon-pin")
        .closest("li")
        .find(".footer-widget__info__text")
        .text(address);
    }
    if (hotel.phone) {
      $(".footer-widget--contact .icon-telephone-call")
        .closest("li")
        .find(".footer-widget__info__text")
        .text(hotel.phone)
        .attr("href", "tel:" + hotel.phone);
    }
    if (hotel.email) {
      $(".footer-widget--contact .icon-envelope")
        .closest("li")
        .find(".footer-widget__info__text")
        .text(hotel.email)
        .attr("href", "mailto:" + hotel.email);
    }

    // Footer about text
    if (hotel.description) {
      $(".footer-widget--about .footer-widget__text").text(hotel.description);
    }

    // Copyright
    $(".main-footer__copyright").html(
      "&copy; Copyright <span class='dynamic-year'>" +
        new Date().getFullYear() +
        "</span> " +
        hotelName +
        ". Tous droits r\u00e9serv\u00e9s."
    );

    // Footer cleanup: remove app store buttons and email in contact
    $(".footer-widget__app").remove();
    $(".footer-widget--contact .icon-envelope").closest("li").remove();

    // Update Facebook link globally
    $(".icon-facebook-f").closest("a").attr("href", "https://www.facebook.com/profile.php?id=61553897532550&sk=reels_tab");

    // Mobile nav
    if (hotel.email) {
      $(".mobile-nav__contact .fa-envelope")
        .closest("li")
        .find("a")
        .text(hotel.email)
        .attr("href", "mailto:" + hotel.email);
    }
    if (hotel.phone) {
      $(".mobile-nav__contact .fa-phone-alt")
        .closest("li")
        .find("a")
        .text(hotel.phone)
        .attr("href", "tel:" + hotel.phone);
    }

    // Social links
    if (hotel.socialLinks) {
      var socialMap = {
        facebook: ".icon-facebook-f",
        instagram: ".icon-instagram",
        twitter: ".icon-x-twitter",
        youtube: ".icon-youtube",
      };
      $.each(hotel.socialLinks, function (network, url) {
        if (url && socialMap[network]) {
          $(socialMap[network]).closest("a").attr("href", url);
        }
      });
    }

    // WhatsApp floating button
    if (hotel.whatsapp) {
      var waNum = hotel.whatsapp.replace(/[^0-9]/g, "");
      if (!$(".honelia-whatsapp").length) {
        $("body").append(
          '<a href="https://wa.me/' +
            waNum +
            '" target="_blank" class="honelia-whatsapp" title="Contactez-nous sur WhatsApp">' +
            '<svg viewBox="0 0 32 32" width="32" height="32"><path fill="#fff" d="M16.004 0h-.008C7.174 0 0 7.176 0 16c0 3.5 1.128 6.742 3.046 9.378L1.054 31.29l6.118-1.96A15.92 15.92 0 0016.004 32C24.826 32 32 24.822 32 16S24.826 0 16.004 0zm9.31 22.616c-.396 1.116-1.95 2.042-3.216 2.312-.866.182-1.998.328-5.81-1.248-4.878-2.016-8.016-6.958-8.258-7.28-.232-.322-1.95-2.6-1.95-4.96s1.234-2.794 1.672-3.174c.396-.344.866-.43 1.154-.43.286 0 .574.002.824.016.264.012.618-.1.968.74.362.868 1.232 3.002 1.34 3.222.108.22.18.478.036.766-.144.292-.216.472-.43.728-.216.254-.454.568-.648.762-.216.216-.44.452-.19.886.252.434 1.118 1.844 2.402 2.986 1.648 1.468 3.038 1.924 3.472 2.138.434.214.686.18.938-.108.254-.29 1.084-1.264 1.374-1.698.288-.434.578-.362.974-.216.396.144 2.526 1.192 2.96 1.41.434.216.722.326.83.506.108.178.108 1.04-.288 2.156z"/></svg>' +
            "</a>"
        );
      }
    }

    // Contact page specific
    if ($(".contact-one__content").length) {
      $(".contact-one__content ul li").each(function () {
        var $icon = $(this).find("i");
        var $link = $(this).find(".contact-one__content__link");
        if ($icon.hasClass("icon-telephone") || $icon.hasClass("icon-phone") || $icon.hasClass("icon-call")) {
          if (hotel.phone) $link.text(hotel.phone).attr("href", "tel:" + hotel.phone);
        } else if ($icon.hasClass("icon-emai2") || $icon.hasClass("icon-envelope")) {
          if (hotel.email) $link.text(hotel.email).attr("href", "mailto:" + hotel.email);
        } else if ($icon.hasClass("icon-pin")) {
          if (address) $link.text(address);
        }
      });
    }

    // Page header title replacement
    $(".page-header__title").each(function () {
      var t = $(this).text();
      $(this).text(t.replace(/Solinom/gi, hotelName));
    });

    // Store for other pages
    window._hotelData = hotel;
  }

  // ============================================================
  // 5. HOME PAGE
  // ============================================================
  function initHomePage() {
    var hotelPromise = api("/hotel");
    var roomsPromise = api("/rooms");
    var reviewsPromise = api("/reviews");

    // Hero slider - use hotel photos
    hotelPromise.done(function (hotel) {
      if (hotel.photos && hotel.photos.length > 0) {
        var $carousel = $(".main-slider-three__carousel");
        var $thumbCarousel = $(".main-slider-three__thumb__carousel");

        // Unslick if initialized
        if ($carousel.hasClass("slick-initialized")) {
          $carousel.slick("unslick");
        }
        if ($thumbCarousel.hasClass("slick-initialized")) {
          $thumbCarousel.slick("unslick");
        }

        var hotelName = hotel.name || "Hotel";
        var slidesHtml = "";
        var thumbsHtml = "";

        var photos = hotel.photos;
        // Ensure at least 3 slides
        while (photos.length < 3) {
          photos = photos.concat(hotel.photos);
        }
        photos = photos.slice(0, Math.max(3, hotel.photos.length));

        $.each(photos, function (i, photo) {
          slidesHtml +=
            '<div class="main-slider-three__item">' +
            '<div class="main-slider-three__bg" style="background-image: url(' +
            photo.url +
            ');"></div>' +
            '<div class="container"><div class="row">' +
            '<div class="col-xl-8"><div class="main-slider-three__content">' +
            '<h5 class="main-slider-three__sub-title">Bienvenue \u00e0 ' +
            hotelName +
            "</h5>" +
            '<div class="main-slider-three__box">' +
            '<h2 class="main-slider-three__title">D\u00e9couvrez Nos <br> Chambres & Profitez<span>De Votre S\u00e9jour</span></h2>' +
            "</div></div></div>" +
            '<div class="col-xl-4"><div class="main-slider-three__thumb">' +
            '<img src="' +
            photo.url +
            '" alt="' +
            hotelName +
            '">' +
            "</div></div></div></div></div>";

          thumbsHtml +=
            '<div class="main-slider-three__thumb__item">' +
            '<img src="' +
            photo.url +
            '" alt="' +
            hotelName +
            ' thumb">' +
            "</div>";
        });

        $carousel.html(slidesHtml);
        $thumbCarousel.html(thumbsHtml);

        // Re-init slick
        $carousel.slick({
          slidesToShow: 1,
          slidesToScroll: 1,
          asNavFor: ".main-slider-three__thumb__carousel",
          autoplay: true,
          fade: true,
          autoplaySpeed: 4000,
          speed: 2000,
          infinite: true,
          arrows: false,
          dots: false,
        });
        $thumbCarousel.slick({
          asNavFor: ".main-slider-three__carousel",
          slidesToScroll: 1,
          autoplay: false,
          slidesToShow: 2,
          infinite: true,
          focusOnSelect: true,
          dots: false,
          arrows: false,
        });
      }

      // About section
      if (hotel.description) {
        $(".about-one__content__text").text(hotel.description);
      }
      $(".about-one__title").text(hotel.name || "");

      // Amenities in feature section
      if (hotel.amenities && hotel.amenities.length > 0) {
        var amenityIcons = {
          parking_free: "icon-parking",
          parking: "icon-parking",
          wifi: "icon-wifi",
          pool: "icon-pool",
          restaurant: "icon-tray",
          spa: "icon-spa-1",
          bar: "icon-bar",
          shuttle: "icon-shuttle",
          tv: "icon-tv",
          business_center: "icon-hotel-1",
        };
        $(".feature-two__item").each(function (i) {
          if (i < hotel.amenities.length) {
            var amenity = hotel.amenities[i];
            $(this)
              .find(".feature-two__item__title")
              .text(getAmenityLabel(amenity));
          }
        });
      }
    });

    // Rooms carousel
    roomsPromise.done(function (rooms) {
      if (!rooms || rooms.length === 0) return;

      var $carousel = $(".tours-one__carousel");

      // Destroy owl carousel
      if ($carousel.data("owl.carousel")) {
        $carousel.trigger("destroy.owl.carousel");
      }

      var html = "";
      var currency = window._hotelData ? window._hotelData.currency : "XAF";

      $.each(rooms, function (i, room) {
        var roomId = room._id || room.id;
        var photoUrl = room.photoUrl || (room.photoUrls && room.photoUrls.length ? room.photoUrls[0].url : "") || "assets/images/room/room-3-1.jpg";
        var beds = "";
        if (room.beds) {
          $.each(room.beds, function (_, bed) {
            beds += bed.count + "x " + getBedLabel(bed.type) + " ";
          });
        }

        html +=
          '<div class="item">' +
          '<div class="room-card-three wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="0ms">' +
          '<div class="room-card-three__inner">' +
          '<div class="room-card-three__thumb">' +
          '<img src="' + photoUrl + '" alt="' + room.name + '">' +
          '</div>' +
          '<div class="room-card-three__content">' +
          '<h4 class="room-card-three__content__title"><a href="checkout.html?roomTypeId=' + roomId + '">' + room.name + '</a></h4>' +
          '<p class="room-card-three__content__text">' + (room.description || "").substring(0, 80) + '</p>' +
          '<div class="room-card-three__content__number">' +
          '<div class="room-card-three__content__number__price">' + formatPrice(room.basePrice, currency) + '/<span>nuit</span></div>' +
          '<p class="room-card-three__content__number__parson">Capacit\u00e9: <strong>' + (room.maxOccupancy || 2) + '</strong></p>' +
          '</div></div></div></div></div>';
      });

      $carousel.html(html);

      // Re-init owl carousel
      var owlOptions = {
        items: 1,
        margin: 0,
        loop: true,
        smartSpeed: 700,
        nav: true,
        navText: [
          '<span class="icon-right-arrow"></span>',
          '<span class="icon-right-arrow2"></span>',
        ],
        dots: false,
        autoplay: true,
        responsive: {
          0: { items: 1 },
          768: { items: 2, margin: 30 },
          992: { items: 3, margin: 30 },
          1199: { items: 4, margin: 30 },
        },
      };
      $carousel.owlCarousel(owlOptions);

      // Reconnect custom nav
      $(".tours-one__carousel__nav--left").off("click").on("click", function () {
        $carousel.trigger("prev.owl.carousel");
      });
      $(".tours-one__carousel__nav--right").off("click").on("click", function () {
        $carousel.trigger("next.owl.carousel");
      });
    });

    // Reviews carousel
    reviewsPromise.done(function (reviews) {
      if (!reviews || reviews.length === 0) return;

      var $carousel = $(".reviews-one__carousel");

      if ($carousel.data("owl.carousel")) {
        $carousel.trigger("destroy.owl.carousel");
      }

      var html = "";
      $.each(reviews, function (i, review) {
        html +=
          '<div class="item">' +
          '<div class="review-card wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="' +
          i * 100 +
          'ms">' +
          '<div class="review-card__content">' +
          '<div class="review-card__star">' +
          generateStars(review.rating) +
          "</div>" +
          '<p class="review-card__text">' +
          (review.comment || "S\u00e9jour agr\u00e9able.") +
          "</p>" +
          '<div class="review-card__author">' +
          '<div class="review-card__author__thumb">' +
          '<div class="honelia-avatar">' +
          (review.guestName ? review.guestName.charAt(0).toUpperCase() : "?") +
          "</div></div>" +
          '<div class="review-card__author__content">' +
          '<h6 class="review-card__author__name">' +
          (review.guestName || "Client") +
          "</h6>" +
          '<span class="review-card__author__subtitle">Client</span>' +
          "</div></div></div>" +
          '<div class="review-card__element"><img src="assets/images/shapes/testimonials-1-1.png" alt></div>' +
          '<div class="review-card__hover-element"><img src="assets/images/shapes/testimonials-hover-1-1.png" alt></div>' +
          "</div></div>";
      });

      $carousel.html(html);

      $carousel.owlCarousel({
        items: 1,
        margin: 0,
        loop: true,
        smartSpeed: 700,
        nav: false,
        dots: false,
        autoplay: true,
        responsive: {
          0: { items: 1 },
          768: { items: 2, margin: 30 },
          992: { items: 2, margin: 30 },
          1199: { items: 3, margin: 30 },
        },
      });
    });

    // Gallery section - use hotel photos
    hotelPromise.done(function (hotel) {
      if (hotel.photos && hotel.photos.length > 0) {
        var $items = $(".gallery-three__item img");
        $.each($items, function (i) {
          if (hotel.photos[i % hotel.photos.length]) {
            $(this).attr("src", hotel.photos[i % hotel.photos.length].url);
          }
        });
      }
    });

    // Banner form - booking search
    $(".banner-form__wrapper").on("submit", function (e) {
      e.preventDefault();
      var checkIn = $(this).find('input[name="checkin"]').val() || $(this).find(".banner-form__wrapper input").eq(0).val();
      var checkOut = $(this).find('input[name="checkout"]').val() || $(this).find(".banner-form__wrapper input").eq(1).val();
      var guests = $(this).find(".quantity-input").val() || 1;

      var params = "?guests=" + guests;
      if (checkIn) params += "&checkIn=" + checkIn;
      if (checkOut) params += "&checkOut=" + checkOut;

      window.location.href = "room.html" + params;
    });
  }

  // ============================================================
  // 6. ROOMS PAGE
  // ============================================================
  var _allRooms = [];

  function buildRoomCard(room, index, currency) {
    var roomId = room._id || room.id;
    var photoUrl = room.photoUrl || (room.photoUrls && room.photoUrls.length ? room.photoUrls[0].url : "") || "assets/images/room/room-3-1.jpg";
    var badgeText = room.beds && room.beds.length ? getBedLabel(room.beds[0].type) : "Chambre";
    var detailUrl = "room-details-3.html?id=" + roomId;
    var desc = (room.description || "").substring(0, 80);

    return (
      '<div class="col-lg-4 col-md-6 wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="' +
      (index * 100) + 'ms">' +
        '<div class="room-card-two">' +
          '<div class="room-card-two__thumb">' +
            '<img src="' + photoUrl + '" alt="' + room.name + '">' +
            '<p class="room-card-two__feature">' + badgeText + '</p>' +
          '</div>' +
          '<div class="room-card-two__content">' +
            '<div class="room-card-two__content__top">' +
              '<div class="room-card-two__content__popup">' +
                '<a href="' + photoUrl + '" class="room-card-two__content__popup__item img-popup">' +
                  '<i class="icon-photo-camera-1"></i>' +
                '</a>' +
              '</div>' +
            '</div>' +
            '<h4 class="room-card-two__content__title">' +
              '<a href="' + detailUrl + '">' + room.name + '</a>' +
            '</h4>' +
            '<div class="room-card-two__content__text__box">' +
              '<p class="room-card-two__content__text">' + desc + '</p>' +
            '</div>' +
            '<div class="room-card-two__content__number">' +
              '<div class="room-card-two__content__number__price">' +
                formatPrice(room.basePrice, currency) + '<span>/nuit</span>' +
              '</div>' +
              '<p class="room-card-two__content__number__parson">Capacit\u00e9: <strong>' + (room.maxOccupancy || 2) + '</strong></p>' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
              '<a href="' + detailUrl + '" class="room-card-two__book-btn" style="background:transparent;color:var(--solinom-base,#CBA36B);border:1px solid var(--solinom-base,#CBA36B);">Voir D\u00e9tail</a>' +
              '<a href="checkout.html?roomTypeId=' + roomId + '&checkIn=&checkOut=&guests=2" class="room-card-two__book-btn">R\u00e9server</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderRooms(rooms) {
    var currency = window._hotelData ? window._hotelData.currency : "XAF";
    var $container = $("#rooms-grid");
    if (!$container.length) {
      $container = $(".room-page .row.gutter-y-30");
    }
    if (!$container.length) return;

    var html = "";
    $.each(rooms, function (i, room) {
      html += buildRoomCard(room, i, currency);
    });
    $container.html(html);

    // Update counter
    $("#rooms-count").text(rooms.length + " Chambre" + (rooms.length > 1 ? "s" : "") + " disponible" + (rooms.length > 1 ? "s" : ""));

    // Re-init WOW
    if (typeof WOW !== "undefined") {
      new WOW().init();
    }
    // Re-init magnific popup
    if (typeof $.fn.magnificPopup !== "undefined") {
      $container.find(".img-popup").magnificPopup({
        type: "image",
        gallery: { enabled: true },
      });
    }
  }

  function sortRooms(rooms, sortBy) {
    var sorted = rooms.slice();
    switch (sortBy) {
      case "price-asc":
        sorted.sort(function (a, b) { return a.basePrice - b.basePrice; });
        break;
      case "price-desc":
        sorted.sort(function (a, b) { return b.basePrice - a.basePrice; });
        break;
      case "capacity":
        sorted.sort(function (a, b) { return (b.maxOccupancy || 2) - (a.maxOccupancy || 2); });
        break;
      case "name":
        sorted.sort(function (a, b) { return a.name.localeCompare(b.name); });
        break;
    }
    return sorted;
  }

  function filterAndRender() {
    var search = ($("#rooms-search").val() || "").toLowerCase();
    var bedFilter = $("#rooms-bed-filter").val();
    var priceFilter = $("#rooms-price-filter").val();
    var sortBy = $("#rooms-sort").val();

    var filtered = _allRooms.filter(function (room) {
      // Filtre recherche nom
      if (search && room.name.toLowerCase().indexOf(search) === -1 &&
          (!room.description || room.description.toLowerCase().indexOf(search) === -1)) return false;
      // Filtre type de lit
      if (bedFilter && bedFilter !== "all") {
        var hasBed = room.beds && room.beds.some(function (b) { return b.type === bedFilter; });
        if (!hasBed) return false;
      }
      // Filtre prix
      if (priceFilter && priceFilter !== "all") {
        var ranges = priceFilter.split("-");
        if (room.basePrice < parseInt(ranges[0]) || room.basePrice > parseInt(ranges[1])) return false;
      }
      return true;
    });

    if (sortBy && sortBy !== "default") filtered = sortRooms(filtered, sortBy);
    renderRooms(filtered);
  }

  function initRoomsPage() {
    api("/rooms").done(function (rooms) {
      if (!rooms || rooms.length === 0) {
        $("#rooms-grid").html('<div class="col-12 text-center"><p>Aucune chambre disponible pour le moment.</p></div>');
        $("#rooms-count").text("0 Chambre");
        return;
      }

      _allRooms = rooms;
      renderRooms(rooms);

      // Filtres et recherche handlers
      $(document).on("change", "#rooms-sort, #rooms-bed-filter, #rooms-price-filter", function () {
        filterAndRender();
      });
      $(document).on("input", "#rooms-search", function () {
        filterAndRender();
      });
    });
  }

  // ============================================================
  // 6b. ROOM DETAILS PAGE
  // ============================================================
  function initRoomDetailsPage() {
    var params = new URLSearchParams(window.location.search);
    var roomId = params.get("id");
    if (!roomId) return;

    api("/rooms/" + roomId).done(function (room) {
      if (!room) return;

      var currency = window._hotelData ? window._hotelData.currency : "XAF";
      var photoUrl = room.photoUrl || (room.photoUrls && room.photoUrls.length ? room.photoUrls[0].url : "") || "assets/images/room/room-3-1.jpg";

      // Page header
      $(".page-header__title").text(room.name);
      $(".solinom-breadcrumb li:last-child span").text(room.name);

      // Gallery images — use photoUrls array if available
      var $gallery = $(".gallery-top__carousel");
      if (!$gallery.length) $gallery = $(".gallery-top .owl-carousel");
      if ($gallery.length) {
        try {
          if ($gallery.hasClass("owl-loaded")) {
            $gallery.trigger("destroy.owl.carousel");
            $gallery.html("");
            $gallery.removeClass("owl-loaded owl-drag owl-hidden");
          }
        } catch (e) { /* ignore destroy errors */ }

        var images = room.photoUrls && room.photoUrls.length ? room.photoUrls : [{ url: photoUrl }];
        var galleryHtml = "";
        $.each(images, function (_, img) {
          galleryHtml += '<div class="item"><div class="gallery-top__card">' +
            '<img src="' + img.url + '" alt="' + room.name + '" style="width:100%;height:350px;object-fit:cover;">' +
            '</div></div>';
        });
        $gallery.html(galleryHtml);
        $gallery.owlCarousel({
          items: 1,
          loop: images.length > 1,
          nav: false,
          dots: false,
          autoplay: true,
          autoplayTimeout: 4000,
          smartSpeed: 700,
          responsive: {
            0: { items: 1 },
            576: { items: Math.min(2, images.length), margin: 20 },
            992: { items: Math.min(3, images.length), margin: 20 }
          }
        });
      }

      // Room info header
      $(".room-details__room-info__title").text(room.name);
      $(".room-details__room-info__form").html('\u00c0 partir de <span>' + formatPrice(room.basePrice, currency) + "</span> par nuit");

      // Info boxes (guests, beds, size)
      var $infoItems = $(".room-details__room-info__bottom__item");
      if ($infoItems.length >= 1) {
        $infoItems.eq(0).find(".room-details__room-info__bottom__title").text((room.maxOccupancy || 2) + " Personne(s)");
        $infoItems.eq(0).find(".room-details__room-info__bottom__subtitle").text("Capacit\u00e9 max");
      }
      if ($infoItems.length >= 2 && room.beds && room.beds.length) {
        var bedText = "";
        $.each(room.beds, function (_, b) { bedText += b.count + "x " + getBedLabel(b.type) + " "; });
        $infoItems.eq(1).find(".room-details__room-info__bottom__title").text(bedText.trim());
        $infoItems.eq(1).find(".room-details__room-info__bottom__subtitle").text("Couchage");
      }
      if ($infoItems.length >= 3 && room.size) {
        $infoItems.eq(2).find(".room-details__room-info__bottom__title").text(room.size + " m\u00b2");
        $infoItems.eq(2).find(".room-details__room-info__bottom__subtitle").text("Superficie");
      }

      // Overview / description
      $(".room-details__info .room-details__text, .room-details__info p").first().text(room.description || "");

      // Beds & Size sections
      if (room.beds && room.beds.length) {
        var bedsDesc = "";
        $.each(room.beds, function (_, b) { bedsDesc += b.count + " x " + getBedLabel(b.type) + "\n"; });
        $("#room-beds-text").text(bedsDesc.trim());
      }
      if (room.size) {
        $("#room-size-text").text(room.size + " m\u00b2");
      } else {
        $("#room-size-text").text("Non renseign\u00e9");
      }

      // Amenities list
      if (room.amenities && room.amenities.length > 0) {
        var amenHtml = "";
        $.each(room.amenities, function (_, a) {
          amenHtml += '<li class="room-details__amenities__item"><i class="icon-mark"></i> ' + getAmenityLabel(a) + "</li>";
        });
        $(".room-details__amenities__list").html(amenHtml);
      }

      // Sidebar booking form — update price display
      $("#sidebar-price-night span").text(formatPrice(room.basePrice, currency));

      // Dynamic price calculation based on dates
      function updateSidebarTotal() {
        var checkInVal = $("#checkin").val();
        var checkOutVal = $("#checkout").val();
        if (checkInVal && checkOutVal) {
          var d1 = new Date(checkInVal);
          var d2 = new Date(checkOutVal);
          var diffMs = d2 - d1;
          var nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          if (nights > 0) {
            var total = room.basePrice * nights;
            $("#sidebar-total span").text(formatPrice(total, currency) + " (" + nights + " nuit" + (nights > 1 ? "s" : "") + ")");
          } else {
            $("#sidebar-total span").text("—");
          }
        } else {
          $("#sidebar-total span").text("—");
        }
      }

      // Init datepickers and bind change events
      if ($.fn.datepicker) {
        try { $("#checkin").datepicker("destroy"); } catch(e) {}
        try { $("#checkout").datepicker("destroy"); } catch(e) {}
        $("#checkin").datepicker({
          dateFormat: "yy-mm-dd",
          minDate: 0,
          onSelect: function (dateText) {
            var nextDay = new Date(dateText);
            nextDay.setDate(nextDay.getDate() + 1);
            $("#checkout").datepicker("option", "minDate", nextDay);
            updateSidebarTotal();
          }
        });
        $("#checkout").datepicker({
          dateFormat: "yy-mm-dd",
          minDate: 1,
          onSelect: function () {
            updateSidebarTotal();
          }
        });
      }

      // Book Now button → link to checkout
      $("#btn-book-now").off("click").on("click", function (e) {
        e.preventDefault();
        var checkIn = $("#checkin").val() || "";
        var checkOut = $("#checkout").val() || "";
        var guests = $("#guests").val() || 2;
        if (!checkIn || !checkOut) {
          alert("Veuillez sélectionner vos dates d'arrivée et de départ.");
          return;
        }
        window.location.href = "checkout.html?roomTypeId=" + roomId +
          "&checkIn=" + checkIn +
          "&checkOut=" + checkOut +
          "&guests=" + guests;
      });
    });

    // Load other rooms for "Autres Chambres" section
    api("/rooms").done(function (rooms) {
      if (!rooms || rooms.length === 0) return;
      var $grid = $("#other-rooms-grid");
      if (!$grid.length) return;
      var currency = window._hotelData ? window._hotelData.currency : "XAF";
      var html = "";
      var count = 0;
      $.each(rooms, function (i, r) {
        var rid = r._id || r.id;
        if (rid === params.get("id") || count >= 3) return;
        html += buildRoomCard(r, count, currency);
        count++;
      });
      if (count === 0) {
        $("#other-rooms-section").hide();
      } else {
        $grid.html(html);
      }
    });
  }

  // ============================================================
  // 7. RESTAURANT PAGE
  // ============================================================
  function initRestaurantPage() {
    api("/menu").done(function (categories) {
      if (!categories || categories.length === 0) return;

      var currency = window._hotelData ? window._hotelData.currency : "XAF";

      // Find all menu sections
      var $menuSections = $(".lunch-menu__left");

      $.each(categories, function (catIdx, category) {
        var itemsHtml = "";

        $.each(category.items || [], function (itemIdx, item) {
          if (!item.isAvailable) return;

          itemsHtml +=
            '<div class="lunch-menu__item">' +
            '<div class="lunch-menu__content">' +
            '<h4 class="lunch-menu__content__title">' +
            item.name +
            "</h4>" +
            (item.description
              ? '<p class="lunch-menu__content__text">' +
                item.description +
                "</p>"
              : "") +
            "</div>" +
            '<div class="lunch-menu__price">' +
            (item.photoUrl
              ? '<div class="lunch-menu__price__thumb"><img src="' +
                item.photoUrl +
                '" alt="' +
                item.name +
                '"></div>'
              : "") +
            '<span class="lunch-menu__price__item">' +
            formatPrice(item.price, currency) +
            "</span>" +
            "</div></div>";
        });

        if (catIdx < $menuSections.length) {
          // Replace existing section
          var $section = $menuSections.eq(catIdx);
          $section
            .find(".sec-title__title, .lunch-menu__title, h3")
            .first()
            .text(category.name);
          $section.find(".lunch-menu__inner").html(itemsHtml);
        } else {
          // Create new section
          var newSection =
            '<div class="lunch-menu__left' +
            (catIdx > 0 ? " lunch-menu__left--two" : "") +
            '">' +
            '<div class="container"><div class="row">' +
            '<div class="col-lg-12">' +
            '<div class="sec-title text-center">' +
            '<h3 class="sec-title__title">' +
            category.name +
            "</h3></div>" +
            '<div class="lunch-menu__inner">' +
            itemsHtml +
            "</div></div></div></div></div>";
          $(".lunch-menu__left").last().after(newSection);
        }
      });
    });
  }

  // ============================================================
  // 8. REVIEWS PAGE
  // ============================================================
  function initReviewsPage() {
    $.when(api("/reviews"), api("/reviews/stats")).done(function (
      reviewsResp,
      statsResp
    ) {
      var reviews = Array.isArray(reviewsResp) ? reviewsResp : reviewsResp[0];
      var stats = Array.isArray(statsResp) ? statsResp : statsResp[0];

      if (!reviews || reviews.length === 0) return;

      var $container = $(".review-card").first().closest(".row");
      if (!$container.length) return;

      var html = "";
      $.each(reviews, function (i, review) {
        html +=
          '<div class="col-lg-4 col-md-6 wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="' +
          (i % 3) * 200 +
          'ms">' +
          '<div class="review-card">' +
          '<div class="review-card__content">' +
          '<div class="review-card__star">' +
          generateStars(review.rating) +
          "</div>" +
          '<p class="review-card__text">' +
          (review.comment || "S\u00e9jour agr\u00e9able.") +
          "</p>" +
          '<div class="review-card__author">' +
          '<div class="review-card__author__thumb">' +
          '<div class="honelia-avatar">' +
          (review.guestName ? review.guestName.charAt(0).toUpperCase() : "?") +
          "</div></div>" +
          '<div class="review-card__author__content">' +
          '<h6 class="review-card__author__name">' +
          (review.guestName || "Client") +
          "</h6>" +
          '<span class="review-card__author__subtitle">Client</span>' +
          "</div></div></div>" +
          '<div class="review-card__element"><img src="assets/images/shapes/testimonials-1-1.png" alt></div>' +
          '<div class="review-card__hover-element"><img src="assets/images/shapes/testimonials-hover-1-1.png" alt></div>' +
          "</div></div>";
      });

      $container.html(html);
    });
  }

  // ============================================================
  // 9. GALLERY PAGE
  // ============================================================
  function initGalleryPage() {
    // Try gallery images first, fallback to hotel photos
    api("/gallery/gallery")
      .done(function (images) {
        if (images && images.length > 0) {
          rebuildGallery(images);
        } else {
          // Use hotel photos as fallback
          api("/hotel").done(function (hotel) {
            if (hotel.photos) {
              var imgs = hotel.photos.map(function (p) {
                return { url: p.url, alt: hotel.name };
              });
              rebuildGallery(imgs);
            }
          });
        }
      })
      .fail(function () {
        api("/hotel").done(function (hotel) {
          if (hotel.photos) {
            var imgs = hotel.photos.map(function (p) {
              return { url: p.url, alt: hotel.name };
            });
            rebuildGallery(imgs);
          }
        });
      });
  }

  function rebuildGallery(images) {
    var $container = $(".gallery-one__card, .gallery-three__item")
      .first()
      .closest(".row");
    // Fallback: find the masonry-layout row directly (when no static cards exist)
    if (!$container.length) {
      $container = $(".gallery-one--page .masonry-layout, .gallery-one .masonry-layout").first();
    }
    if (!$container.length) return;

    var colClasses = [
      "col-md-6 col-lg-4",
      "col-md-6 col-lg-8",
      "col-md-6 col-lg-4",
      "col-md-6 col-lg-4",
      "col-md-6 col-lg-8",
      "col-md-6 col-lg-4",
    ];

    var html = "";
    $.each(images, function (i, img) {
      var colClass = colClasses[i % colClasses.length];
      var url = img.url || img;
      var alt = img.alt || "Gallery";

      html +=
        '<div class="' +
        colClass +
        '">' +
        '<div class="gallery-one__card">' +
        '<img src="' +
        url +
        '" alt="' +
        alt +
        '">' +
        '<div class="gallery-one__card__hover">' +
        '<a href="' +
        url +
        '" class="img-popup">' +
        '<div class="gallery-one__card__icon"><span class="gallery-one__card__icon__item"></span></div>' +
        "</a></div></div></div>";
    });

    // Destroy existing isotope before replacing HTML
    if (typeof $.fn.isotope !== "undefined" && $container.data("isotope")) {
      $container.isotope("destroy");
    }

    $container.html(html);

    // Re-init isotope and image popups
    if (typeof $.fn.imagesLoaded !== "undefined") {
      $container.imagesLoaded(function () {
        if (typeof $.fn.isotope !== "undefined") {
          $container.isotope({ layoutMode: "masonry" });
        }
      });
    }
    if (typeof $.fn.magnificPopup !== "undefined") {
      $container.find(".img-popup").magnificPopup({
        type: "image",
        gallery: { enabled: true },
      });
    }
  }

  // ============================================================
  // 10. CONTACT PAGE
  // ============================================================
  function initContactPage() {
    // Override form submission
    var $form = $(".contact-form-validated");
    if (!$form.length) return;

    // Wait a bit for jQuery Validate to initialize
    setTimeout(function () {
      var validator = $form.data("validator");
      if (validator) {
        validator.settings.submitHandler = function (form) {
          submitContactForm($(form));
        };
      } else {
        // Fallback: direct event
        $form.on("submit", function (e) {
          e.preventDefault();
          submitContactForm($(this));
        });
      }
    }, 500);
  }

  function submitContactForm($form) {
    var $btn = $form.find('button[type="submit"]');
    var btnText = $btn.text();
    $btn.text("Envoi en cours...").prop("disabled", true);

    var data = {
      name: $form.find('[name="name"]').val(),
      email: $form.find('[name="email"]').val(),
      phone: $form.find('[name="phone"]').val(),
      subject: $form.find('[name="subject"]').val(),
      message: $form.find('[name="message"]').val(),
    };

    api("/contact", "POST", data)
      .done(function () {
        showToast("Message envoy\u00e9 avec succ\u00e8s !", "success");
        $form.find("input, textarea").val("");
      })
      .fail(function () {
        showToast("Erreur lors de l'envoi. Veuillez r\u00e9essayer.", "error");
      })
      .always(function () {
        $btn.text(btnText).prop("disabled", false);
      });
  }

  // ============================================================
  // 11. CHECKOUT / BOOKING PAGE
  // ============================================================
  function initCheckoutPage() {
    var params = new URLSearchParams(window.location.search);
    var roomTypeId = params.get("roomTypeId");

    if (!roomTypeId) return;

    var checkIn = params.get("checkIn") || "";
    var checkOut = params.get("checkOut") || "";
    var guests = parseInt(params.get("guests")) || 2;
    var _currentRoom = null;

    // Pre-fill date fields if passed in URL
    if (checkIn) $('[name="checkIn"], #booking-checkin').val(checkIn);
    if (checkOut) $('[name="checkOut"], #booking-checkout').val(checkOut);

    function updateSummary(room) {
      if (!room) return;
      var currency = window._hotelData ? window._hotelData.currency : "XAF";
      var ci = $('[name="checkIn"], #booking-checkin').val() || checkIn;
      var co = $('[name="checkOut"], #booking-checkout').val() || checkOut;
      var nights = 1;
      if (ci && co) {
        var d1 = new Date(ci);
        var d2 = new Date(co);
        nights = Math.max(1, Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)));
      }
      var total = room.basePrice * nights;

      // Update order table
      var $tbody = $(".checkout-page__order-table tbody");
      if ($tbody.length) {
        $tbody.html(
          "<tr><td>" + room.name + "</td><td>" + formatPrice(room.basePrice, currency) + "</td></tr>" +
          "<tr><td>Dur\u00e9e</td><td>" + nights + " nuit" + (nights > 1 ? "s" : "") + "</td></tr>" +
          "<tr><td>Voyageurs</td><td>" + guests + " personne(s)</td></tr>" +
          '<tr class="total-row"><td><strong>Total</strong></td><td><strong>' + formatPrice(total, currency) + "</strong></td></tr>"
        );
      }

      // Room image
      var imgUrl = room.photoUrl || (room.photoUrls && room.photoUrls.length ? room.photoUrls[0].url : "");
      if (imgUrl) {
        $(".checkout-recap__img-wrap").html(
          '<img class="checkout-room-img" src="' + imgUrl + '" alt="' + room.name + '">'
        );
      }
    }

    // Fetch room details
    api("/rooms/" + roomTypeId).done(function (room) {
      if (!room) return;
      _currentRoom = room;

      // Update page header
      $(".page-header__title").text("R\u00e9servation");
      $(".solinom-breadcrumb li:last-child span").text(room.name);

      // Update order summary
      updateSummary(room);

      // Check availability if dates provided
      if (checkIn && checkOut) {
        api("/availability", "GET", {
          roomTypeId: roomTypeId,
          checkIn: checkIn,
          checkOut: checkOut,
        }).done(function (avail) {
          if (!avail.available) {
            showToast("D\u00e9sol\u00e9, cette chambre n'est pas disponible pour ces dates.", "error");
          }
        });
      }
    });

    // Re-calc when dates change
    $(document).on("change", '[name="checkIn"], [name="checkOut"], #booking-checkin, #booking-checkout', function () {
      if (_currentRoom) updateSummary(_currentRoom);
    });

    // Handle booking form submission
    $(document).on("click", "#btn-book", function (e) {
      e.preventDefault();
      if (!_currentRoom) return;

      var firstName = $('[name="first-name"]').val() || "";
      var lastName = $('[name="last-name"]').val() || "";
      var email = $('[name="email"]').val() || "";
      var phone = $('[name="form-phone"]').val() || "";
      var ci = $('[name="checkIn"], #booking-checkin').val() || checkIn;
      var co = $('[name="checkOut"], #booking-checkout').val() || checkOut;

      if (!firstName || !lastName || !email) {
        showToast("Veuillez remplir le prénom, le nom et l'email.", "error");
        return;
      }
      if (!ci || !co) {
        showToast("Veuillez sélectionner les dates d'arrivée et de départ.", "error");
        return;
      }

      var $btn = $(this);
      $btn.text("Réservation en cours...").prop("disabled", true);

      api("/bookings", "POST", {
        roomTypeId: roomTypeId,
        checkInDate: ci,
        checkOutDate: co,
        adults: guests,
        children: 0,
        guestFirstName: firstName,
        guestLastName: lastName,
        guestEmail: email,
        guestPhone: phone,
      })
        .done(function (result) {
          var code = result.confirmationCode || result.reservationId || "";
          // Hide form sections and button, show confirmation
          $(".checkout-page__billing-address, .checkout-page__shipping-address, .checkout-page__details, .checkout-page__payment").hide();
          $("#btn-book").hide();
          $(".checkout-page__recap-top").after(
            '<div class="honelia-confirmation">' +
            '<div class="honelia-confirmation__icon"><i class="icon-mark" style="font-size:48px;"></i></div>' +
            "<h3>Réservation Confirmée !</h3>" +
            '<div class="honelia-confirmation__details">' +
            "<p>Merci <strong>" + firstName + " " + lastName + "</strong></p>" +
            "<p>Chambre: <strong>" + _currentRoom.name + "</strong></p>" +
            "<p>Arrivée: <strong>" + ci + "</strong> — Départ: <strong>" + co + "</strong></p>" +
            '<p class="honelia-confirmation__code">Code: <strong>' + code + "</strong></p>" +
            "<p>Statut: <strong>" + (result.status || "En attente") + "</strong></p>" +
            "<p class='honelia-confirmation__email'>Un email de confirmation sera envoyé à <strong>" + email + "</strong></p>" +
            "</div>" +
            '<div class="honelia-confirmation__actions">' +
            '<a href="index.html" class="solinom-btn solinom-btn--base honelia-confirmation__btn">Retour à l\'accueil</a>' +
            '<a href="room.html" class="solinom-btn honelia-confirmation__btn honelia-confirmation__btn--outline">Voir nos chambres</a>' +
            "</div>" +
            "</div>"
          );
        })
        .fail(function (xhr) {
          var msg = "Erreur lors de la réservation.";
          if (xhr.responseJSON && xhr.responseJSON.error) {
            msg = xhr.responseJSON.error;
          }
          showToast(msg, "error");
        })
        .always(function () {
          $btn.text("Réserver maintenant").prop("disabled", false);
        });
    });
  }

  // ============================================================
  // 12. ABOUT PAGE
  // ============================================================
  function initAboutPage() {
    api("/hotel").done(function (hotel) {
      if (!hotel) return;

      // About text
      if (hotel.description) {
        $(".about-one__content__text").text(hotel.description);
      }

      // Hotel name
      $(".about-one__title, .about-two__title").text(hotel.name || "");

      // Amenities
      if (hotel.amenities) {
        $(".amenities-one__card, .feature-two__item").each(function (i) {
          if (i < hotel.amenities.length) {
            $(this)
              .find(
                ".amenities-one__card__title, .feature-two__item__title, h4, h3"
              )
              .first()
              .text(getAmenityLabel(hotel.amenities[i]));
          }
        });
      }

      // Stats
      if (hotel.photos) {
        $(".counter__count[data-stop]").each(function (i) {
          if (i === 0 && hotel.amenities) {
            $(this).attr("data-stop", hotel.amenities.length);
          }
        });
      }
    });

    // Gallery for about page
    api("/gallery/about").done(function (images) {
      if (images && images.length > 0) {
        $(".about-one__thumb img, .about-two__thumb img").each(function (i) {
          if (images[i]) {
            $(this).attr("src", images[i].url);
          }
        });
      }
    });
  }

  // ============================================================
  // 13. CSS STYLES
  // ============================================================
  function injectStyles() {
    var css =
      ".honelia-toast{position:fixed;bottom:30px;right:30px;padding:16px 24px;border-radius:8px;color:#fff;font-size:15px;z-index:99999;opacity:0;transform:translateY(20px);transition:all .3s ease;max-width:400px;box-shadow:0 4px 20px rgba(0,0,0,.15)}" +
      ".honelia-toast--visible{opacity:1;transform:translateY(0)}" +
      ".honelia-toast--success{background:#2ecc71}" +
      ".honelia-toast--error{background:#e74c3c}" +
      ".honelia-avatar{width:50px;height:50px;border-radius:50%;background:#c4a35a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700}" +
      ".honelia-whatsapp{position:fixed;bottom:90px;right:30px;width:56px;height:56px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;z-index:9999;box-shadow:0 4px 15px rgba(0,0,0,.2);transition:transform .3s}" +
      ".honelia-whatsapp:hover{transform:scale(1.1)}" +
      ".honelia-confirmation{text-align:center;padding:50px 40px;background:linear-gradient(135deg,#faf8f4 0%,#f5f0e8 100%);border-radius:16px;margin-top:30px;border:1px solid rgba(203,163,107,.2);box-shadow:0 8px 30px rgba(40,62,70,.08)}" +
      ".honelia-confirmation__icon{width:80px;height:80px;border-radius:50%;background:var(--solinom-base,#CBA36B);color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:36px}" +
      ".honelia-confirmation h3{color:var(--solinom-gray2,#283E46);font-size:28px;margin-bottom:25px;font-family:var(--solinom-heading-font,'DM Sans',sans-serif)}" +
      ".honelia-confirmation__details{background:#fff;border-radius:12px;padding:25px 30px;margin-bottom:25px;border:1px solid rgba(0,0,0,.06)}" +
      ".honelia-confirmation__details p{margin-bottom:12px;font-size:15px;color:#555}" +
      ".honelia-confirmation__details p strong{color:var(--solinom-gray2,#283E46)}" +
      ".honelia-confirmation__code{font-size:18px!important;padding:12px 0;border-top:1px solid #eee;border-bottom:1px solid #eee;margin:15px 0!important}" +
      ".honelia-confirmation__code strong{color:var(--solinom-base,#CBA36B)!important;font-size:20px;letter-spacing:1px}" +
      ".honelia-confirmation__email{color:#888!important;font-size:13px!important;margin-top:15px!important}" +
      ".honelia-confirmation__actions{display:flex;gap:15px;justify-content:center;flex-wrap:wrap;margin-top:10px}" +
      ".honelia-confirmation__btn{padding:12px 30px!important;font-size:14px!important;border-radius:4px}" +
      ".honelia-confirmation__btn--outline{background:transparent!important;color:var(--solinom-base,#CBA36B)!important;border:2px solid var(--solinom-base,#CBA36B)!important}" +
      ".honelia-confirmation__btn--outline:hover{background:var(--solinom-base,#CBA36B)!important;color:#fff!important}" +
      /* Checkout page improvements */
      ".checkout-page{padding:80px 0}" +
      ".checkout-page__your-order{background:#fff;border-radius:12px;padding:30px;box-shadow:0 4px 20px rgba(0,0,0,.06);border:1px solid rgba(0,0,0,.06);position:sticky;top:120px}" +
      ".checkout-page__your-order__title{font-size:22px;color:var(--solinom-gray2,#283E46);margin-bottom:20px;padding-bottom:15px;border-bottom:2px solid var(--solinom-base,#CBA36B)}" +
      ".checkout-page__order-table{width:100%}" +
      ".checkout-page__order-table thead th{font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#888;padding:10px 0;border-bottom:1px solid #eee}" +
      ".checkout-page__order-table tbody td{padding:12px 0;border-bottom:1px solid #f5f5f5;font-size:15px;color:#555}" +
      ".checkout-page__order-table .total-row td{border-top:2px solid var(--solinom-base,#CBA36B);border-bottom:none;padding-top:15px;font-size:18px}" +
      ".checkout-page__order-table .total-row strong{color:var(--solinom-base,#CBA36B)}" +
      "#btn-book{width:100%;text-align:center;padding:14px;font-size:15px;margin-top:25px;border-radius:4px;letter-spacing:1px;position:relative;z-index:1}" +
      ".ui-datepicker{z-index:9999!important}" +
      ".checkout-page__billing-address__title,.checkout-page__shipping-address__title{font-size:20px;color:var(--solinom-gray2,#283E46);margin-bottom:20px}" +
      ".checkout-page__input-box input,.checkout-page__input-box textarea{border:1px solid #e0ddd8;border-radius:6px;transition:border-color .3s}" +
      ".checkout-page__input-box input:focus,.checkout-page__input-box textarea:focus{border-color:var(--solinom-base,#CBA36B);outline:none}" +
      /* Room Cards - fix dimensions */
      ".room-card-three__thumb{height:280px;overflow:hidden}" +
      ".room-card-three__thumb img{width:100%;height:100%;object-fit:cover}" +
      ".room-card-three__content{padding:20px;background:#fff;position:relative}" +
      ".room-card-three__content__title{font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".room-card-three__content__text{font-size:13px;line-height:1.5;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;margin-bottom:12px}" +
      ".room-card-three__content__number{display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;gap:8px}" +
      ".room-card-three__content__number__price{font-size:16px;font-weight:700;white-space:nowrap}" +
      ".room-card-three__content__number__parson{font-size:13px;white-space:nowrap}" +
      /* room-card-two: taille uniforme sans casser le design overlay */
      ".room-card-two__thumb img{height:420px;object-fit:cover}" +
      ".room-card-two__content__title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}" +
      ".room-card-two__content__number__price{font-size:16px;white-space:nowrap}" +
      ".room-card-two__content__number__parson{white-space:nowrap;font-size:13px}" +
      ".room-card-two__book-btn{display:inline-block;margin-top:10px;padding:7px 22px;background:var(--solinom-base,#CBA36B);color:#fff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;transition:all .3s;text-decoration:none}" +
      ".room-card-two__book-btn:hover{background:var(--solinom-gray2,#283E46);color:#fff}" +
      ".room-card-two:hover .room-card-two__book-btn{background:var(--solinom-gray2,#283E46)}" +
      ".rooms-filter-bar{display:flex;flex-wrap:wrap;gap:15px;align-items:center;margin-bottom:30px;padding:20px;background:#f8f6f3;border-radius:8px}" +
      ".rooms-filter-bar input[type='text']{flex:1;min-width:200px;padding:10px 15px;border:1px solid #ddd;border-radius:4px;font-size:14px;outline:none}" +
      ".rooms-filter-bar input[type='text']:focus{border-color:#c4a35a}" +
      ".rooms-filter-bar select,.rooms-filter-bar .bootstrap-select{min-width:150px}" +
      ".checkout-room-img{width:100%;border-radius:10px;object-fit:cover;height:100%;min-height:200px}" +
      ".checkout-recap__img-wrap{height:100%;min-height:200px}" +
      ".checkout-page__recap-top{padding:30px}" +
      ".checkout-page__recap-top .checkout-page__your-order__title{margin-bottom:15px}" +
      "@media(max-width:767px){.rooms-filter-bar{flex-direction:column}.rooms-filter-bar input[type='text'],.rooms-filter-bar select,.rooms-filter-bar .bootstrap-select{width:100%;min-width:auto}.checkout-recap__img-wrap{min-height:180px;margin-bottom:20px}}";

    $("<style>").text(css).appendTo("head");
  }

  // ============================================================
  // 14. INITIALIZATION
  // ============================================================
  $(document).ready(function () {
    injectStyles();

    // Global: fetch hotel info for all pages
    api("/hotel").done(function (hotel) {
      injectHotelInfo(hotel);
    });

    // Page detection
    var path = window.location.pathname;
    var page = path.substring(path.lastIndexOf("/") + 1) || "index.html";

    // Home page
    if ($(".main-slider-three").length || page === "index.html" || page === "") {
      initHomePage();
    }

    // Room pages (list/grid)
    if (
      page.indexOf("room") > -1 &&
      page.indexOf("details") === -1 &&
      ($(".room-card-two").length || $("#rooms-grid").length)
    ) {
      initRoomsPage();
    }

    // Room details page
    if (
      page.indexOf("details") > -1 &&
      $(".room-details").length
    ) {
      initRoomDetailsPage();
    }

    // Restaurant page
    if (page.indexOf("resturent") > -1 && $(".lunch-menu").length) {
      initRestaurantPage();
    }

    // Reviews page (not on home)
    if (
      page.indexOf("review") > -1 &&
      !$(".main-slider-three").length &&
      $(".review-card").length
    ) {
      initReviewsPage();
    }

    // Gallery page
    if (
      page.indexOf("gallery") > -1 &&
      ($(".gallery-one__card").length || $(".gallery-three__item").length || $(".gallery-one .masonry-layout").length || $(".gallery-one--page .masonry-layout").length)
    ) {
      initGalleryPage();
    }

    // Contact page
    if (page.indexOf("contact") > -1 && $(".contact-form-validated").length) {
      initContactPage();
    }

    // Checkout page
    if (page.indexOf("checkout") > -1) {
      initCheckoutPage();
    }

    // About page (not home)
    if (page.indexOf("about") > -1 && !$(".main-slider-three").length) {
      initAboutPage();
    }
  });
})(jQuery);

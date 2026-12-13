// Ported from WeChat mini program calculator (index.js).
// Calculation logic, rates, validation and messages are identical to the mini program.
(function () {
  var STATE_TEXT =
    "AL,Alabama,中部,3.5|AZ,Arizona,西部,4|AR,Arkansas,中部,3.5|" +
    "CA,California,西部,4|CO,Colorado,中部,3.5|CT,Connecticut,东部,3|" +
    "DE,Delaware,东部,3|DC,Washington D.C.,东部,3|FL,Florida,中部,3.5|" +
    "GA,Georgia,中部,3.5|ID,Idaho,西部,4|IL,Illinois,中部,3.5|" +
    "IN,Indiana,中部,3.5|IA,Iowa,中部,3.5|KS,Kansas,中部,3.5|" +
    "KY,Kentucky,中部,3.5|LA,Louisiana,中部,3.5|ME,Maine,东部,3|" +
    "MD,Maryland,东部,3|MA,Massachusetts,东部,3|MI,Michigan,中部,3.5|" +
    "MN,Minnesota,中部,3.5|MS,Mississippi,中部,3.5|MO,Missouri,中部,3.5|" +
    "MT,Montana,西部,4|NE,Nebraska,中部,3.5|NV,Nevada,西部,4|" +
    "NH,New Hampshire,东部,3|NJ,New Jersey,东部,3|NM,New Mexico,中部,3.5|" +
    "NY,New York,东部,3|NC,North Carolina,中部,3.5|ND,North Dakota,中部,3.5|" +
    "OH,Ohio,东部,3|OK,Oklahoma,中部,3.5|OR,Oregon,西部,4|" +
    "PA,Pennsylvania,东部,3|RI,Rhode Island,东部,3|SC,South Carolina,中部,3.5|" +
    "SD,South Dakota,中部,3.5|TN,Tennessee,中部,3.5|TX,Texas,中部,3.5|" +
    "UT,Utah,西部,4|VT,Vermont,东部,3|VA,Virginia,中部,3.5|" +
    "WA,Washington,西部,4|WV,West Virginia,中部,3.5|" +
    "WI,Wisconsin,中部,3.5|WY,Wyoming,中部,3.5";

  var US_STATES = [
    {
      code: "",
      region: "",
      rate: 0,
      label: "请选择目的地州",
    },
  ];

  STATE_TEXT.split("|").forEach(function (row) {
    var item = row.split(",");

    US_STATES.push({
      code: item[0],
      region: item[2],
      rate: Number(item[3]),
      label: item[0] + " · " + item[1],
    });
  });

  var data = {
    serviceType: "china",
    weightUnit: "lb",
    sizeUnit: "inch",
    domesticZone: "ontario",

    usStates: US_STATES,
    selectedStateIndex: 0,
    selectedStateCode: "",
    selectedStateLabel: "请选择目的地州",
    selectedStateRegion: "",
    selectedUsRate: 0,

    showStatePicker: false,
    tempStateIndex: 0,

    isIrregular: false,

    price: "",
    baseFreight: "",
    irregularFee: "0.00",
    actualWeight: "",
    volumeWeight: "",
    chargeWeight: "",
    rate: "",
    serviceName: "",
    chargeReason: "",

    valid: false,
    error: "",
  };

  var root = document.querySelector(".mp-calculator");
  if (!root) return;

  // Page may preselect a service tab (e.g. canada-shipping.html).
  var defaultService = root.getAttribute("data-default-service");
  if (defaultService === "canada" || defaultService === "usa") {
    data.serviceType = defaultService;
  }

  function $(selector) {
    return root.querySelector(selector);
  }
  function $all(selector) {
    return Array.prototype.slice.call(root.querySelectorAll(selector));
  }
  function toggle(el, show) {
    if (el) el.classList.toggle("mp-hidden", !show);
  }
  function setText(selector, text) {
    var el = $(selector);
    if (el) el.textContent = text;
  }

  function render() {
    $all("[data-service]").forEach(function (el) {
      el.classList.toggle(
        "mp-service-active",
        el.dataset.service === data.serviceType,
      );
    });
    toggle($("#mp-desc-china"), data.serviceType === "china");
    toggle($("#mp-desc-canada"), data.serviceType === "canada");
    toggle($("#mp-desc-usa"), data.serviceType === "usa");

    $all("[data-weight-unit]").forEach(function (el) {
      el.classList.toggle("mp-active", el.dataset.weightUnit === data.weightUnit);
    });
    setText("#mp-weight-unit-label", data.weightUnit === "lb" ? "LB" : "KG");
    toggle($("#mp-weight-hint-china"), data.serviceType === "china");
    toggle($("#mp-weight-hint-other"), data.serviceType !== "china");

    $all("[data-size-unit]").forEach(function (el) {
      el.classList.toggle("mp-active", el.dataset.sizeUnit === data.sizeUnit);
    });

    toggle($("#mp-block-china"), data.serviceType === "china");
    toggle($("#mp-block-canada"), data.serviceType === "canada");
    toggle($("#mp-block-usa"), data.serviceType === "usa");

    $all("[data-zone]").forEach(function (el) {
      el.classList.toggle("mp-choice-active", el.dataset.zone === data.domesticZone);
    });

    var pickerBox = $("#mp-picker-box");
    pickerBox.classList.toggle("mp-picker-selected", !!data.selectedStateCode);
    setText("#mp-picker-label", data.selectedStateLabel);
    $all("[data-band-rate]").forEach(function (el) {
      el.classList.toggle(
        "mp-band-active",
        Number(el.dataset.bandRate) === data.selectedUsRate,
      );
    });
    toggle($("#mp-selected-rate"), !!data.selectedStateCode);
    if (data.selectedStateCode) {
      setText(
        "#mp-selected-rate",
        data.selectedStateCode +
          "属于" +
          data.selectedStateRegion +
          "地区，单价为$" +
          data.selectedUsRate +
          " CAD/磅",
      );
    }

    $all("[data-irregular]").forEach(function (el) {
      el.classList.toggle(
        "mp-yes-no-active",
        (el.dataset.irregular === "yes") === data.isIrregular,
      );
    });

    toggle($("#mp-error"), !!data.error);
    setText("#mp-error", data.error);

    toggle($("#mp-result"), data.valid);
    if (data.valid) {
      setText("#mp-result-service", data.serviceName);
      setText("#mp-result-price", data.price);
      setText("#mp-detail-actual", data.actualWeight + " 磅");
      setText("#mp-detail-volume", data.volumeWeight + " 磅");
      setText("#mp-detail-charge", data.chargeWeight + " 磅");
      setText("#mp-detail-rate", "$" + data.rate + " CAD/磅");
      toggle($("#mp-detail-usa"), data.serviceType === "usa");
      if (data.serviceType === "usa") {
        setText(
          "#mp-detail-destination",
          data.selectedStateCode + " · " + data.selectedStateRegion,
        );
        setText("#mp-detail-base", "$" + data.baseFreight + " CAD");
        setText("#mp-detail-irregular", "$" + data.irregularFee + " CAD");
      }
      setText("#mp-result-note", data.chargeReason);
    }

    toggle($("#mp-result-placeholder"), !data.valid);
    setText(
      "#mp-booking-btn",
      data.serviceType === "china"
        ? "回国行李预约取件"
        : data.serviceType === "canada"
          ? "境内行李邮寄预约取件"
          : "邮寄到美国行李预约取件",
    );
    toggle($("#mp-footer-china"), data.serviceType === "china");
    toggle($("#mp-footer-other"), data.serviceType !== "china");

    toggle($("#mp-state-picker"), data.showStatePicker);
    if (data.showStatePicker) renderStateList();
  }

  function renderStateList() {
    var list = $("#mp-state-list");
    list.innerHTML = "";
    data.usStates.forEach(function (item, index) {
      var row = document.createElement("div");
      row.className =
        "mp-state-picker-item mp-clickable" +
        (data.tempStateIndex === index ? " mp-state-picker-selected" : "");
      row.id = "mp-state-" + index;
      var html =
        '<div class="mp-state-picker-item-name">' + item.label + "</div>";
      if (item.rate > 0) {
        html +=
          '<div class="mp-state-picker-item-rate">' +
          item.region +
          " · $" +
          item.rate +
          "/磅</div>";
      }
      if (data.tempStateIndex === index) {
        html += '<div class="mp-state-picker-check">✓</div>';
      }
      row.innerHTML = html;
      row.addEventListener("click", function () {
        chooseTemporaryState(index);
      });
      list.appendChild(row);
    });
    var selected = list.querySelector("#mp-state-" + data.tempStateIndex);
    if (selected) {
      list.scrollTop =
        selected.offsetTop - list.clientHeight / 2 + selected.clientHeight / 2;
    }
  }

  function setData(patch) {
    Object.keys(patch).forEach(function (key) {
      data[key] = patch[key];
    });
    render();
  }

  function getServiceConfig() {
    if (data.serviceType === "canada") {
      return {
        name: "加拿大境内邮寄",
        divisor: 160,
        minimum: 22,
        maximum: 100,
      };
    }

    if (data.serviceType === "usa") {
      return {
        name: "邮寄到美国",
        divisor: 160,
        minimum: 22,
        maximum: 100,
      };
    }

    return {
      name: "回国行李",
      divisor: 166,
      minimum: 15,
      maximum: 80,
    };
  }

  function bookPickup() {
    // Same Tencent survey as the mini program (sid/hash), opened as a web page.
    var url =
      data.serviceType === "china"
        ? "https://wj.qq.com/s2/29017136/yxoz/"
        : "https://wj.qq.com/s2/29044230/d3ja/";
    window.open(url, "_blank", "noopener");
  }

  function openStatePicker() {
    var currentIndex = data.selectedStateIndex || 0;

    setData({
      showStatePicker: true,
      tempStateIndex: currentIndex,
    });
  }

  function chooseTemporaryState(index) {
    setData({
      tempStateIndex: index,
    });
  }

  function confirmStatePicker() {
    var index = data.tempStateIndex;
    var state = data.usStates[index];

    setData({
      selectedStateIndex: index,
      selectedStateCode: state.code,
      selectedStateLabel: state.label,
      selectedStateRegion: state.region,
      selectedUsRate: state.rate,
      showStatePicker: false,
      valid: false,
      error: "",
    });
  }

  function closeStatePicker() {
    setData({
      showStatePicker: false,
      tempStateIndex: data.selectedStateIndex,
    });
  }

  function clearResult() {
    if (data.valid || data.error) {
      setData({
        valid: false,
        error: "",
      });
    }
  }

  function formSubmit(formData) {
    var weight = Number(formData.weight);
    var length = Number(formData.length);
    var width = Number(formData.width);
    var height = Number(formData.height);

    var config = getServiceConfig();
    var rate = 0;

    setData({
      valid: false,
      error: "",
    });

    if (!isFinite(weight) || weight <= 0) {
      setData({
        error: "请输入正确的行李重量",
      });
      return;
    }

    var weightLb = data.weightUnit === "kg" ? weight / 0.45359237 : weight;

    if (weightLb > config.maximum) {
      setData({
        error:
          "单件行李实际重量不能超过" +
          config.maximum +
          "磅，请分箱打包后再计算哦！",
      });
      return;
    }

    if (
      !isFinite(length) ||
      !isFinite(width) ||
      !isFinite(height) ||
      length <= 0 ||
      width <= 0 ||
      height <= 0
    ) {
      setData({
        error: "请完整填写行李的长、宽、高",
      });
      return;
    }

    if (data.sizeUnit === "cm") {
      length = length / 2.54;
      width = width / 2.54;
      height = height / 2.54;
    }

    if (data.serviceType === "china") {
      var rateInput = String(formData.rate || "").trim();

      if (rateInput === "") {
        setData({
          error: "请输入行李单价",
        });
        return;
      }

      if (
        !/^\d+(\.\d)?$/.test(rateInput) ||
        !isFinite(Number(rateInput)) ||
        Number(rateInput) <= 0
      ) {
        setData({
          error: "单价需大于0，最多保留一位小数",
        });
        return;
      }

      rate = Number(rateInput);
    } else if (data.serviceType === "canada") {
      rate = data.domesticZone === "ontario" ? 1.5 : 2;
    } else {
      if (!data.selectedStateCode || data.selectedUsRate <= 0) {
        setData({
          error: "请选择美国目的地州",
        });
        return;
      }

      rate = data.selectedUsRate;
    }

    var rawVolumeWeight = (length * width * height) / config.divisor;

    var volumeWeight =
      Math.ceil(Number((rawVolumeWeight * 2).toFixed(10))) / 2;

    var chargeWeight = Math.max(weightLb, volumeWeight, config.minimum);

    var baseFreight = chargeWeight * rate;

    var irregularFee =
      data.serviceType === "usa" && data.isIrregular ? 25 : 0;

    var totalPrice = baseFreight + irregularFee;

    var chargeReason = "";

    if (weightLb < config.minimum && volumeWeight < config.minimum) {
      chargeReason = "本件行李按最低计费重量" + config.minimum + "磅计算";
    } else if (volumeWeight > weightLb) {
      chargeReason = "体积重量较大，本件行李按体积重量计费";
    } else {
      chargeReason = "本件行李按实际重量计费";
    }

    setData({
      valid: true,
      error: "",

      price: totalPrice.toFixed(2),
      baseFreight: baseFreight.toFixed(2),
      irregularFee: irregularFee.toFixed(2),

      actualWeight: String(Number(weightLb.toFixed(2))),

      volumeWeight: String(volumeWeight),

      chargeWeight: String(Number(chargeWeight.toFixed(2))),

      rate: String(Number(rate.toFixed(1))),

      serviceName: config.name,

      chargeReason: chargeReason,
    });

    var result = $("#mp-result");
    if (result && window.innerWidth <= 900) {
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  $all("[data-service]").forEach(function (el) {
    el.addEventListener("click", function () {
      setData({ serviceType: el.dataset.service, valid: false, error: "" });
    });
  });
  $all("[data-weight-unit]").forEach(function (el) {
    el.addEventListener("click", function () {
      setData({ weightUnit: el.dataset.weightUnit, valid: false, error: "" });
    });
  });
  $all("[data-size-unit]").forEach(function (el) {
    el.addEventListener("click", function () {
      setData({ sizeUnit: el.dataset.sizeUnit, valid: false, error: "" });
    });
  });
  $all("[data-zone]").forEach(function (el) {
    el.addEventListener("click", function () {
      setData({ domesticZone: el.dataset.zone, valid: false, error: "" });
    });
  });
  $all("[data-irregular]").forEach(function (el) {
    el.addEventListener("click", function () {
      setData({
        isIrregular: el.dataset.irregular === "yes",
        valid: false,
        error: "",
      });
    });
  });
  $all("input").forEach(function (el) {
    el.addEventListener("input", clearResult);
  });

  $("#mp-picker-box").addEventListener("click", openStatePicker);
  $("#mp-state-cancel").addEventListener("click", closeStatePicker);
  $("#mp-state-confirm").addEventListener("click", confirmStatePicker);
  $("#mp-state-picker").addEventListener("click", function (e) {
    if (e.target === this) closeStatePicker();
  });
  $("#mp-booking-btn").addEventListener("click", bookPickup);

  $("#mp-form").addEventListener("submit", function (e) {
    e.preventDefault();
    formSubmit({
      weight: $("#mp-input-weight").value,
      length: $("#mp-input-length").value,
      width: $("#mp-input-width").value,
      height: $("#mp-input-height").value,
      rate: $("#mp-input-rate").value,
    });
  });

  render();
})();

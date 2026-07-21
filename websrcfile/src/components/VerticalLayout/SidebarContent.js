import React, { useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import PropTypes from "prop-types";


// //Import Scrollbar
import SimpleBar from "simplebar-react";

// MetisMenu
import MetisMenu from "metismenujs";
import withRouter from "components/Common/withRouter";
import { Link } from "react-router-dom";

//i18n
import { withTranslation } from "react-i18next";

const SidebarContent = props => {
  const ref = useRef();
  const activateParentDropdown = useCallback((item) => {
    item.classList.add("active");
    const parent = item.parentElement;
    const parent2El = parent.childNodes[1];

    if (parent2El && parent2El.id !== "side-menu") {
      parent2El.classList.add("mm-show");
    }

    if (parent) {
      parent.classList.add("mm-active");
      const parent2 = parent.parentElement;

      if (parent2) {
        parent2.classList.add("mm-show"); // ul tag

        const parent3 = parent2.parentElement; // li tag

        if (parent3) {
          parent3.classList.add("mm-active"); // li
          parent3.childNodes[0].classList.add("mm-active"); //a
          const parent4 = parent3.parentElement; // ul
          if (parent4) {
            parent4.classList.add("mm-show"); // ul
            const parent5 = parent4.parentElement;
            if (parent5) {
              parent5.classList.add("mm-show"); // li
              parent5.childNodes[0].classList.add("mm-active"); // a tag
            }
          }
        }
      }
      scrollElement(item);
      return false;
    }
    scrollElement(item);
    return false;
  }, []);

  const removeActivation = (items) => {
    for (var i = 0; i < items.length; ++i) {
      var item = items[i];
      const parent = items[i].parentElement;

      if (item && item.classList.contains("active")) {
        item.classList.remove("active");
      }
      if (parent) {
        const parent2El =
          parent.childNodes && parent.childNodes.lenght && parent.childNodes[1]
            ? parent.childNodes[1]
            : null;
        if (parent2El && parent2El.id !== "side-menu") {
          parent2El.classList.remove("mm-show");
        }

        parent.classList.remove("mm-active");
        const parent2 = parent.parentElement;

        if (parent2) {
          parent2.classList.remove("mm-show");

          const parent3 = parent2.parentElement;
          if (parent3) {
            parent3.classList.remove("mm-active"); // li
            parent3.childNodes[0].classList.remove("mm-active");

            const parent4 = parent3.parentElement; // ul
            if (parent4) {
              parent4.classList.remove("mm-show"); // ul
              const parent5 = parent4.parentElement;
              if (parent5) {
                parent5.classList.remove("mm-show"); // li
                parent5.childNodes[0].classList.remove("mm-active"); // a tag
              }
            }
          }
        }
      }
    }
  };

  const path = useLocation();
  const activeMenu = useCallback(() => {
    const pathName = path.pathname;
    let matchingMenuItem = null;
    const ul = document.getElementById("side-menu");
    const items = ul.getElementsByTagName("a");
    removeActivation(items);

    for (let i = 0; i < items.length; ++i) {
      if (pathName === items[i].pathname) {
        matchingMenuItem = items[i];
        break;
      }
    }
    if (matchingMenuItem) {
      activateParentDropdown(matchingMenuItem);
    }
  }, [path.pathname, activateParentDropdown]);

  useEffect(() => {
    ref.current.recalculate();
  }, []);

  useEffect(() => {
    new MetisMenu("#side-menu");
    activeMenu();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    activeMenu();
  }, [activeMenu]);

  function scrollElement(item) {
    if (item) {
      const currentPosition = item.offsetTop;
      if (currentPosition > window.innerHeight) {
        ref.current.getScrollElement().scrollTop = currentPosition - 300;
      }
    }
  }

  return (
    <React.Fragment>
      <SimpleBar className="h-100" ref={ref}>
        <div id="sidebar-menu">
          <ul className="metismenu list-unstyled" id="side-menu">
            
            {/* Main Dashboard Section */}
            <li className="menu-title text-uppercase fw-medium">
              <i className="mdi mdi-view-dashboard-outline me-1"></i>
              {props.t("Main")}
            </li>
            <li>
              <Link to="/dashboard" className="waves-effect">
                <i className="bx bx-home-circle text-primary font-size-18"></i>
                <span className="ms-1">{props.t("Dashboard")}</span>
              </Link>
            </li>

            {/* Core Business Section */}
            <li className="menu-title text-uppercase fw-medium mt-3">
              <i className="mdi mdi-briefcase-outline me-1"></i>
              {props.t("Core Business")}
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-buildings text-success font-size-18"></i>
                <span className="ms-1">{props.t("Entity")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/entity/add" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-success me-2 font-size-15"></i>
                    {props.t("Add Entity")}
                  </Link>
                </li>
                <li>
                  <Link to="/entity/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Entities")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-group text-warning font-size-18"></i>
                <span className="ms-1">{props.t("Party")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/party/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Party")}
                  </Link>
                </li>
                <li>
                  <Link to="/party/add" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-success me-2 font-size-15"></i>
                    {props.t("Add Party")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-package text-danger font-size-18"></i>
                <span className="ms-1">{props.t("Commodity")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/commodity/add" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-success me-2 font-size-15"></i>
                    {props.t("Add Commodity")}
                  </Link>
                </li>
                <li>
                  <Link to="/commodity/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Commodities")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/quality-rebate" className="waves-effect">
                <i className="bx bx-clipboard text-info font-size-18"></i>
                <span className="ms-1">{props.t("Quality & Rebate")}</span>
              </Link>
            </li>

            {/* Operations Section */}
            <li className="menu-title text-uppercase fw-medium mt-3">
              <i className="mdi mdi-cog-outline me-1"></i>
              {props.t("Operations")}
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-file text-primary font-size-18"></i>
                <span className="ms-1">{props.t("Contract")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/contracts" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Contract")}
                  </Link>
                </li>
                <li>
                  <Link to="/contract/create" className="d-flex align-items-center">
                    <i className="mdi mdi-file-plus text-success me-2 font-size-15"></i>
                    {props.t("New Contract")}
                  </Link>
                </li>
                <li>
                  <Link to="/contract/amend" className="d-flex align-items-center">
                    <i className="mdi mdi-file-edit text-warning me-2 font-size-15"></i>
                    {props.t("Amend Contract")}
                  </Link>
                </li>
                <li>
                  <Link to="/contract/cancel" className="d-flex align-items-center">
                    <i className="mdi mdi-file-remove text-danger me-2 font-size-15"></i>
                    {props.t("Cancel Contract")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-money text-warning font-size-18"></i>
                <span className="ms-1">{props.t("Contract Settlement")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/contract-settlement" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-warning me-2 font-size-15"></i>
                    {props.t("Raise Settlement")}
                  </Link>
                </li>
                <li>
                  <Link to="/contract-settlement/requests" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("Settlement Requests")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-transfer text-danger font-size-18"></i>
                <span className="ms-1">{props.t("Contract Requests")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/contract-requests/cancel" className="d-flex align-items-center">
                    <i className="mdi mdi-file-cancel text-danger me-2 font-size-15"></i>
                    {props.t("Cancel Requests")}
                  </Link>
                </li>
                <li>
                  <Link to="/contract-requests/amend" className="d-flex align-items-center">
                    <i className="mdi mdi-file-edit-outline text-warning me-2 font-size-15"></i>
                    {props.t("Amend Requests")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-receipt text-success font-size-18"></i>
                <span className="ms-1">{props.t("Proforma Invoice")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/invoice/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Invoice")}
                  </Link>
                </li>
                <li>
                  <Link to="/invoice/new" className="d-flex align-items-center">
                    <i className="mdi mdi-file-send text-primary me-2 font-size-15"></i>
                    {props.t("New Invoice")}
                  </Link>
                </li>
                <li>
                  <Link to="/invoice/amend" className="d-flex align-items-center">
                    <i className="mdi mdi-file-edit text-warning me-2 font-size-15"></i>
                    {props.t("Amend Invoice")}
                  </Link>
                </li>
                <li>
                  <Link to="/invoice/cancel" className="d-flex align-items-center">
                    <i className="mdi mdi-file-remove text-danger me-2 font-size-15"></i>
                    {props.t("Cancel Invoice")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-git-compare text-warning font-size-18"></i>
                <span className="ms-1">{props.t("Loading")}</span>
              </Link>
              <ul className="sub-menu">
              <li>
                  <Link to="/loading/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Loading")}
                  </Link>
                </li>
                <li>
                  <Link to="/loading/add" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-success me-2 font-size-15"></i>
                    {props.t("Add Loading")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-refresh text-danger font-size-18"></i>
                <span className="ms-1">{props.t("Unloading")}</span>
              </Link>
              <ul className="sub-menu">
              <li>
                  <Link to="/all-update-unloading" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Unloading")}
                  </Link>
                </li>
                <li>
                  <Link to="/pre-unloading-deatils" className="d-flex align-items-center">
                    <i className="mdi mdi-file-document text-primary me-2 font-size-15"></i>
                    {props.t("Pre Unloading Details")}
                  </Link>
                </li>
                <li>
                  <Link to="/interim-unloading-quality-report" className="d-flex align-items-center">
                    <i className="mdi mdi-file-chart text-warning me-2 font-size-15"></i>
                    {props.t("Interim Quality Report")}
                  </Link>
                </li>
                <li>
                  <Link to="/post-unloading-deatils" className="d-flex align-items-center">
                    <i className="mdi mdi-file-check text-success me-2 font-size-15"></i>
                    {props.t("Post Unloading Details")}
                  </Link>
                </li>
                <li>
                  <Link to="/reject-consignments" className="d-flex align-items-center">
                    <i className="mdi mdi-close-circle text-danger me-2 font-size-15"></i>
                    {props.t("Reject Consignments")}
                  </Link>
                </li>
              </ul>
            </li>

            {/* Transport Management */}
            <li className="menu-title text-uppercase fw-medium mt-3">
              <i className="mdi mdi-truck-outline me-1"></i>
              {props.t("Transport")}
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-car text-primary font-size-18"></i>
                <span className="ms-1">{props.t("Transporter")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/transporter/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Transporters")}
                  </Link>
                </li>
                <li>
                  <Link to="/transporter/add" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-success me-2 font-size-15"></i>
                    {props.t("Add Transporter")}
                  </Link>
                </li>
              </ul>
            </li>

          

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-package text-success font-size-18"></i>
                <span className="ms-1">{props.t("Transport Requests")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/transport-request" className="d-flex align-items-center">
                    <i className="mdi mdi-plus-circle text-success me-2 font-size-15"></i>
                    {props.t("New Request")}
                  </Link>
                </li>
                <li>
                  <Link to="/transport-request/all" className="d-flex align-items-center">
                    <i className="mdi mdi-format-list-bulleted text-info me-2 font-size-15"></i>
                    {props.t("All Requests")}
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/bilty/all" className="waves-effect">
                <i className="bx bx-file text-warning font-size-18"></i>
                <span className="ms-1">{props.t("Bilty")}</span>
              </Link>
            </li>

            {/* System Management */}
            <li className="menu-title text-uppercase fw-medium mt-3">
              <i className="mdi mdi-account-cog-outline me-1"></i>
              {props.t("System")}
            </li>

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="bx bx-user-circle text-info font-size-18"></i>
                <span className="ms-1">{props.t("Users")}</span>
              </Link>
              <ul className="sub-menu">
                <li>
                  <Link to="/user/add" className="d-flex align-items-center">
                    <i className="mdi mdi-account-plus text-success me-2 font-size-15"></i>
                    {props.t("Add User")}
                  </Link>
                </li>
                <li>
                  <Link to="/user/all" className="d-flex align-items-center">
                    <i className="mdi mdi-account-group text-info me-2 font-size-15"></i>
                    {props.t("All Users")}
                  </Link>
                </li>
              </ul>
            </li>

            {/* Logout */}
            <li>
              <Link to="/logout" className="waves-effect">
                <i className="bx bx-power-off text-danger font-size-18"></i>
                <span className="ms-1">{props.t("Logout")}</span>
              </Link>
            </li>

          </ul>
        </div>
      </SimpleBar>
    </React.Fragment>
  );
};

SidebarContent.propTypes = {
  location: PropTypes.object,
  t: PropTypes.any,
};

export default withRouter(withTranslation()(SidebarContent));

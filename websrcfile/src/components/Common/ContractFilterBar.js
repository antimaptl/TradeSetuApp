/**
 * ContractFilterBar
 * -----------------
 * Reusable search + filter bar for contract list pages.
 *
 * Props:
 *  quickSearch      {string}        - controlled value
 *  onQuickSearch    {fn(string)}    - onChange handler
 *  statusFilter     {string}        - 'all' | 'active' | 'pending' | 'completed' | 'amendment_pending'
 *  onStatusFilter   {fn(string)}    - onChange handler
 *  statusOptions    {array}         - optional override of status pills
 *                                    default: All / Active / Pending / Completed
 *  showAdvanced     {boolean}
 *  onToggleAdvanced {fn}
 *
 *  // Advanced filter values (all optional — only render if prop is passed)
 *  advContractNo    {string}
 *  onAdvContractNo  {fn(string)}
 *  advSeller        {object|null}   - react-select value
 *  onAdvSeller      {fn}
 *  advBuyer         {object|null}
 *  onAdvBuyer       {fn}
 *  advCommodity     {object|null}
 *  onAdvCommodity   {fn}
 *  advDateFrom      {string}
 *  onAdvDateFrom    {fn(string)}
 *  advDateTo        {string}
 *  onAdvDateTo      {fn(string)}
 *  onClearAdvanced  {fn}
 *
 *  sellerOptions    {array}         - react-select options
 *  buyerOptions     {array}
 *  commodityOptions {array}
 *
 *  resultCount      {number}
 */

import React from "react"
import { Row, Col } from "reactstrap"
import Select from "react-select"

const DEFAULT_STATUS_OPTIONS = [
  { key: "all",               label: "All",           color: "#556ee6", bg: "#eef0fb" },
  { key: "active",            label: "Active",        color: "#0ab39c", bg: "#e6f9f6" },
  { key: "pending",           label: "Pending",       color: "#fd7e14", bg: "#fff3e0" },
  { key: "completed",         label: "Completed",     color: "#6f42c1", bg: "#f0ebff" },
  { key: "amendment_pending", label: "Amend Pending", color: "#f1b44c", bg: "#fff8e6" },
]

const SELECT_STYLES = {
  menu:      b => ({ ...b, zIndex: 99999, position: "absolute" }),
  menuList:  b => ({ ...b, maxHeight: 200 }),
  control:   b => ({ ...b, minHeight: 36, height: 36, fontSize: 13 }),
  container: b => ({ ...b, position: "relative", zIndex: 99999 }),
}

const ContractFilterBar = ({
  // Quick search
  quickSearch = "",
  onQuickSearch,
  searchPlaceholder = "Search by contract no., seller, buyer…",

  // Status pills
  statusFilter = "all",
  onStatusFilter,
  statusOptions = DEFAULT_STATUS_OPTIONS,

  // Advanced toggle
  showAdvanced = false,
  onToggleAdvanced,

  // Advanced fields
  advContractNo,   onAdvContractNo,
  advSeller,       onAdvSeller,
  advBuyer,        onAdvBuyer,
  advCommodity,    onAdvCommodity,
  advDateFrom,     onAdvDateFrom,
  advDateTo,       onAdvDateTo,
  onClearAdvanced,

  // Select options
  sellerOptions    = [],
  buyerOptions     = [],
  commodityOptions = [],

  // Result count (shown at right of bar)
  resultCount,
}) => {
  return (
    <>
      {/* ── Search & Filter Bar ── */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #e9ecef",
          borderRadius: 12,
          padding: "14px 18px",
          marginBottom: 10,
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {/* Quick search */}
          <div style={{ flex: "1 1 220px", position: "relative", minWidth: 180 }}>
            <i
              className="bx bx-search"
              style={{
                position: "absolute", left: 11, top: "50%",
                transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16,
              }}
            />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={quickSearch}
              onChange={e => onQuickSearch && onQuickSearch(e.target.value)}
              style={{
                width: "100%", paddingLeft: 34, paddingRight: 12,
                height: 38, border: "1px solid #e9ecef", borderRadius: 8,
                fontSize: 13, outline: "none", color: "#374151", background: "#f8f9fa",
              }}
            />
          </div>

          {/* Status pills */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {statusOptions.map(f => (
              <button
                key={f.key}
                onClick={() => onStatusFilter && onStatusFilter(f.key)}
                style={{
                  padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                  cursor: "pointer", transition: "all .15s",
                  backgroundColor: statusFilter === f.key ? f.color : "#f3f4f8",
                  color: statusFilter === f.key ? "#fff" : "#6b7280",
                  border: statusFilter === f.key ? `1px solid ${f.color}` : "1px solid #e9ecef",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Advanced toggle */}
          {onToggleAdvanced && (
            <button
              onClick={onToggleAdvanced}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                cursor: "pointer", border: "1px solid #e9ecef",
                background: showAdvanced ? "#556ee6" : "#f3f4f8",
                color: showAdvanced ? "#fff" : "#6b7280",
                transition: "all .15s", whiteSpace: "nowrap",
              }}
            >
              <i className="bx bx-slider-alt" style={{ fontSize: 14 }} />
              Advanced Filter
              <i className={`bx bx-chevron-${showAdvanced ? "up" : "down"}`} style={{ fontSize: 14 }} />
            </button>
          )}

          {/* Result count */}
          {resultCount !== undefined && (
            <span style={{ marginLeft: "auto", fontSize: 12, color: "#9ca3af", fontWeight: 600, whiteSpace: "nowrap" }}>
              {resultCount} result{resultCount !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {/* ── Advanced Search Panel ── */}
      {showAdvanced && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e9ecef",
            borderRadius: 12,
            padding: "18px 20px",
            marginBottom: 16,
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            position: "relative",
            zIndex: 99999,
            overflow: "visible",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: "#374151", display: "flex", alignItems: "center", gap: 6 }}>
              <i className="bx bx-filter-alt" style={{ color: "#556ee6" }} />
              Advanced Filters
            </span>
            {onClearAdvanced && (
              <button
                onClick={onClearAdvanced}
                style={{ fontSize: 11, color: "#f46a6a", fontWeight: 600, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
              >
                <i className="bx bx-x" /> Clear All
              </button>
            )}
          </div>

          <Row>
            {/* Contract No. */}
            {onAdvContractNo !== undefined && (
              <Col xs={12} sm={6} md={4} lg={2} className="mb-3">
                <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 5 }}>
                  Contract No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. CNT-001"
                  value={advContractNo}
                  onChange={e => onAdvContractNo(e.target.value)}
                  style={{ width: "100%", height: 36, border: "1px solid #e9ecef", borderRadius: 7, padding: "0 10px", fontSize: 13, outline: "none", background: "#f8f9fa" }}
                />
              </Col>
            )}

            {/* Seller */}
            {onAdvSeller !== undefined && (
              <Col xs={12} sm={6} md={4} lg={2} className="mb-3">
                <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 5 }}>
                  Seller
                </label>
                <Select
                  options={sellerOptions}
                  isClearable
                  placeholder="Select seller…"
                  value={advSeller}
                  onChange={onAdvSeller}
                  styles={SELECT_STYLES}
                />
              </Col>
            )}

            {/* Buyer */}
            {onAdvBuyer !== undefined && (
              <Col xs={12} sm={6} md={4} lg={2} className="mb-3">
                <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 5 }}>
                  Buyer
                </label>
                <Select
                  options={buyerOptions}
                  isClearable
                  placeholder="Select buyer…"
                  value={advBuyer}
                  onChange={onAdvBuyer}
                  styles={SELECT_STYLES}
                />
              </Col>
            )}

            {/* Commodity */}
            {onAdvCommodity !== undefined && (
              <Col xs={12} sm={6} md={4} lg={2} className="mb-3">
                <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 5 }}>
                  Commodity
                </label>
                <Select
                  options={commodityOptions}
                  isClearable
                  placeholder="Select"
                  value={advCommodity}
                  onChange={onAdvCommodity}
                  styles={SELECT_STYLES}
                />
              </Col>
            )}

            {/* Delivery From */}
            {onAdvDateFrom !== undefined && (
              <Col xs={12} sm={6} md={4} lg={2} className="mb-3">
                <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 5 }}>
                  Delivery From
                </label>
                <input
                  type="date"
                  value={advDateFrom}
                  onChange={e => onAdvDateFrom(e.target.value)}
                  style={{ width: "100%", height: 36, border: "1px solid #e9ecef", borderRadius: 7, padding: "0 10px", fontSize: 13, outline: "none", background: "#f8f9fa" }}
                />
              </Col>
            )}

            {/* Delivery To */}
            {onAdvDateTo !== undefined && (
              <Col xs={12} sm={6} md={4} lg={2} className="mb-3">
                <label style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 5 }}>
                  Delivery To
                </label>
                <input
                  type="date"
                  value={advDateTo}
                  onChange={e => onAdvDateTo(e.target.value)}
                  style={{ width: "100%", height: 36, border: "1px solid #e9ecef", borderRadius: 7, padding: "0 10px", fontSize: 13, outline: "none", background: "#f8f9fa" }}
                />
              </Col>
            )}
          </Row>
        </div>
      )}
    </>
  )
}

export default ContractFilterBar

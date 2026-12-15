import { call, put, takeEvery } from "redux-saga/effects";
import {
  GET_BILTY_BY_LOADING,
  GET_BILTY_BY_CONTRACT,
  DOWNLOAD_BILTY_PDF,
} from "./actionTypes";
import {
  getBiltyByLoadingSuccess,
  getBiltyByLoadingFail,
  getBiltyByContractSuccess,
  getBiltyByContractFail,
  downloadBiltyPDFSuccess,
  downloadBiltyPDFFail,
} from "./actions";
import { getJwtBiltyByLoading, getJwtBiltyByContract, downloadJwtBiltyPDF } from "helpers/fakebackend_helper";
import Swal from "sweetalert2";

// Get Bilty by Loading ID
function* getBiltyByLoadingSaga({ payload: loadingId }) {
  try {
    const response = yield call(getJwtBiltyByLoading, loadingId);
    yield put(getBiltyByLoadingSuccess(response));
    
    // Show bilty details in modal
    const bilty = response.data || response;
    const commodities = bilty.commodityDetails || [];
    
    // Build commodity table rows
    let commodityRows = '';
    if (commodities && commodities.length > 0) {
      commodityRows = commodities.map(item => `
        <tr>
          <td>${item.sr_no || ''}</td>
          <td>${item.commodity_name || 'N/A'}</td>
          <td>${item.quantity || '0'} ${item.quantity_unit || ''}</td>
          <td>₹${item.rate_per_unit || '0'}</td>
          <td>₹${item.amount || '0'}</td>
        </tr>
      `).join('');
    }
    
    Swal.fire({
      title: `<strong>Bilty Details - ${bilty.bilty_number || 'N/A'}</strong>`,
      html: `
        <div class="text-start" style="max-height: 70vh; overflow-y: auto;">
          <div class="row mb-3">
            <div class="col-6">
              <p class="mb-1"><strong>Bilty Number:</strong><br/>${bilty.bilty_number || 'N/A'}</p>
              <p class="mb-1"><strong>Bilty Date:</strong><br/>${bilty.bilty_date ? new Date(bilty.bilty_date).toLocaleDateString('en-GB') : 'N/A'}</p>
              <p class="mb-1"><strong>Type:</strong><br/><span class="badge ${bilty.bilty_type === 'online' ? 'bg-info' : 'bg-secondary'}">${bilty.bilty_type || 'N/A'}</span></p>
            </div>
            <div class="col-6">
              <p class="mb-1"><strong>Truck Number:</strong><br/>${bilty.truck_number || 'N/A'}</p>
              <p class="mb-1"><strong>Driver Name:</strong><br/>${bilty.driver_name || 'N/A'}</p>
              <p class="mb-1"><strong>License No:</strong><br/>${bilty.driver_license_no || 'N/A'}</p>
            </div>
          </div>
          
          <hr/>
          
          <div class="row mb-3">
            <div class="col-6">
              <p class="mb-1"><strong>Consignor:</strong><br/>${bilty.consignor_name || 'N/A'}</p>
              <p class="mb-1"><strong>Origin:</strong><br/>${bilty.origin || 'N/A'}</p>
            </div>
            <div class="col-6">
              <p class="mb-1"><strong>Consignee:</strong><br/>${bilty.consignee_name || 'N/A'}</p>
              <p class="mb-1"><strong>Destination:</strong><br/>${bilty.destination || 'N/A'}</p>
            </div>
          </div>
          
          <hr/>
          
          <div class="mb-3">
            <p class="mb-1"><strong>Transporter:</strong><br/>${bilty.transporter_name || 'N/A'}</p>
            ${bilty.transporter_address ? `<p class="mb-1 small text-muted">${bilty.transporter_address}</p>` : ''}
            ${bilty.transporter_gstin ? `<p class="mb-1 small">GSTIN: ${bilty.transporter_gstin}</p>` : ''}
          </div>
          
          <hr/>
          
          <div class="mb-3">
            <h6 class="mb-2">Commodity Details:</h6>
            <table class="table table-sm table-bordered">
              <thead class="table-light">
                <tr>
                  <th>Sr.</th>
                  <th>Commodity</th>
                  <th>Quantity</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${commodityRows || '<tr><td colspan="5" class="text-center">No commodities</td></tr>'}
              </tbody>
            </table>
          </div>
          
          <hr/>
          
          <div class="row mb-3">
            <div class="col-6">
              <p class="mb-1"><strong>Total Freight:</strong><br/><span class="text-primary fw-bold">₹${bilty.total_freight || '0'}</span></p>
              <p class="mb-1"><strong>Advance Amount:</strong><br/>₹${bilty.advance_amount || '0'}</p>
              <p class="mb-1"><strong>To Pay Amount:</strong><br/>₹${bilty.to_pay_amount || '0'}</p>
            </div>
            <div class="col-6">
              <p class="mb-1"><strong>Freight Paid By:</strong><br/>${bilty.freight_paid_by || 'N/A'}</p>
              <p class="mb-1"><strong>GST Extra:</strong><br/>${bilty.gst_payable_extra ? 'Yes' : 'No'}</p>
              <p class="mb-1"><strong>Approval Status:</strong><br/>
                ${bilty.transporter_approved 
                  ? '<span class="badge bg-success"><i class="mdi mdi-check-circle me-1"></i>Approved</span>' 
                  : '<span class="badge bg-warning"><i class="mdi mdi-clock-outline me-1"></i>Pending</span>'}
              </p>
            </div>
          </div>
          
          ${bilty.transporter_approved && bilty.pdf_url ? `
            <hr/>
            <div class="alert alert-success mb-0">
              <i class="mdi mdi-check-circle me-2"></i>
              Bilty approved on ${bilty.transporter_approved_at ? new Date(bilty.transporter_approved_at).toLocaleString('en-GB') : 'N/A'}
              <br/>
              <small>PDF URL: ${bilty.pdf_url}</small>
            </div>
          ` : ''}
        </div>
      `,
      width: 800,
      confirmButtonColor: '#556ee6',
      confirmButtonText: 'Close',
    });
  } catch (error) {
    yield put(getBiltyByLoadingFail(error.response?.data?.message || error.message));
  }
}

// Download Bilty PDF
function* downloadBiltyPDFSaga({ payload: loadingId }) {
  try {
    const response = yield call(downloadJwtBiltyPDF, loadingId);
    yield put(downloadBiltyPDFSuccess(response));
    
    // Create blob and trigger download
    if (response.pdf_url) {
      // If PDF URL is provided, open in new tab
      window.open(response.pdf_url, '_blank');
    } else if (response instanceof Blob || response.data) {
      // If binary data is returned, create blob and download
      const blob = response instanceof Blob ? response : new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bilty_${loadingId}_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
    
    Swal.fire({
      icon: 'success',
      title: 'Download Started',
      text: 'Bilty PDF download has started.',
      confirmButtonColor: '#556ee6',
      timer: 2000,
      timerProgressBar: true,
    });
  } catch (error) {
    yield put(downloadBiltyPDFFail(error.response?.data?.message || error.message));
    Swal.fire({
      icon: 'error',
      title: 'Download Failed',
      text: error.response?.data?.message || error.message || 'Failed to download bilty PDF',
      confirmButtonColor: '#556ee6',
    });
  }
}

// Get Bilties by Contract ID
function* getBiltyByContractSaga({ payload: contractId }) {
  try {
    const response = yield call(getJwtBiltyByContract, contractId);
    yield put(getBiltyByContractSuccess(response.data || response));
  } catch (error) {
    yield put(getBiltyByContractFail(error.response?.data?.message || error.message));
  }
}

function* biltySaga() {
  yield takeEvery(GET_BILTY_BY_LOADING, getBiltyByLoadingSaga);
  yield takeEvery(GET_BILTY_BY_CONTRACT, getBiltyByContractSaga);
  yield takeEvery(DOWNLOAD_BILTY_PDF, downloadBiltyPDFSaga);
}

export default biltySaga;

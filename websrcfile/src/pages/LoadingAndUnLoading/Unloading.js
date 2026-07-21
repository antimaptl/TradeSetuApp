import Breadcrumb from "components/Common/Breadcrumb"
import React, { useState } from "react"
import "../../assets/scss/custom/pages/_contract.scss"
import {
  CardTitle,
  Col,
  Container,
  Form,
  Input,
  Label,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
  CardBody,
  Card,
  Modal,
  ModalHeader,
  ModalBody,
  Table,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import classnames from "classnames"
import Select from "react-select"

import { useFormik } from "formik"
import * as Yup from "yup"

const LoadingAndUnloading = () => {
  const { t } = useTranslation()

  const [activeTab, setActiveTab] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [files, setFiles] = useState({})
  const [preview, setPreview] = useState({})
  const [showTable, setShowTable] = useState(false)
  // const [selectedContract, setSelectedContract] = useState(null)

  const handleSelect = () => {
    setShowModal(activeTab) // Set modal to current active tab ("1", "2", or "3")
  }

  const handleFileUpload = (e, doc) => {
    const selectedFiles = Array.from(e.target.files)

    const previews = selectedFiles.map(file => {
      if (file.type === "application/pdf") {
        return { type: "pdf", url: URL.createObjectURL(file) }
      } else {
        return { type: "image", url: URL.createObjectURL(file) }
      }
    })

    setFiles(prev => ({
      ...prev,
      [doc]: [...(prev[doc] || []), ...selectedFiles],
    }))

    setPreview(prev => ({
      ...prev,
      [doc]: [...(prev[doc] || []), ...previews],
    }))
  }

  const openCamera = doc => {
    let input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.capture = "camera"
    input.multiple = true
    input.onchange = e => handleFileUpload(e, doc)
    input.click()
  }

  const openFileDialog = doc => {
    let input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*,application/pdf"
    input.multiple = true
    input.onchange = e => handleFileUpload(e, doc)
    input.click()
  }

  const removeFile = (doc, index) => {
    setPreview(prev => ({
      ...prev,
      [doc]: prev[doc].filter((_, i) => i !== index),
    }))

    setFiles(prev => ({
      ...prev,
      [doc]: prev[doc].filter((_, i) => i !== index),
    }))
  }

  const toggleTab = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
      setShowModal(false) // Close modal when switching tabs
    }
  }

  const commodityOptions = [
    { value: "Wheat", label: "Wheat" },
    { value: "Rice", label: "Rice" },
    { value: "Cotton", label: "Cotton" },
    { value: "Sugar", label: "Sugar" },
  ]
  const brokerOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]
  const buyerOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]
  const priceOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]

  // Validation Schema
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      per: "",
      broker: "",
      buyer: "",
      price: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select commodity"),
      broker: Yup.string().required("Please select broker"),
      buyer: Yup.string().required("Please select buyer"),
      price: Yup.string().required("Please select price field"),
      contractno: Yup.string().required("Please Contract No field"),
      contractDeliveryStartDate: Yup.string().required(
        "Please Contract Delivery Start Date field"
      ),
      contractDeliveryendDate: Yup.string().required(
        "Please Contract Delivery end Date  field"
      ),
    }),

    onSubmit: values => {
      console.log("Form Submitted:", values)
      setShowTable(true)
    },
  })

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Loading And Unloading")}
          breadcrumbItem={t("Loading And Unloading Page")}
        />

        <Row>
          <Col>
            <div className="chat-leftsidebar me-lg-4">
              {/* TAB NAVIGATION */}
              <div className="chat-leftsidebar-nav position-relative">
                <div className="new-tab-wrapper">
                  <Nav pills justified>
                    <NavItem>
                      <NavLink
                        className={classnames({
                          active: activeTab === "1"
                        })}
                        onClick={() => toggleTab("1")}
                      >
                        <span className="d-sm-block">UPDATE NEW LOADING</span>
                      </NavLink>
                    </NavItem>

                    <NavItem className="middle-tab">
                      <NavLink
                        className={classnames({
                          active: activeTab === "2",
                        })}
                        onClick={() => toggleTab("2")}
                      >
                        <span className="d-sm-block">
                          ADD DOCUMENTS IN A LOADING
                        </span>
                      </NavLink>
                    </NavItem>

                    <NavItem>
                      <NavLink
                        className={classnames({
                          active: activeTab === "3",
                        })}
                        onClick={() => toggleTab("3")}
                      >
                        <span className="d-sm-block">
                          UPDATE CHANGE IN TRUCK
                        </span>
                      </NavLink>
                    </NavItem>
                  </Nav>
                </div>

                {/* TAB CONTENT */}
                 {activeTab === "" ? null : (
                <TabContent activeTab={activeTab} className="py-1">
                  {/* TAB 1 : UPDATE NEW LOADING */}
                  <TabPane  tabId={activeTab}>
                    <div>
                      <Row>
                        <Col lg={12}>
                          <Card>
                            <CardBody>
                              <Form
                                onSubmit={e => {
                                  e.preventDefault()
                                  validation.handleSubmit()
                                  return false
                                }}
                              >
                                <CardTitle className="mb-4">
                                  Search the Contract for updating loading:
                                </CardTitle>

                                  <div className="card-design">
                                    <Row>
                                      <Col lg={6}>
                                        <div>
                                          {/* Buyer  Name */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Buyer Name{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              :
                                            </Label>
                                            <Select
                                              options={buyerOptions}
                                              value={buyerOptions.find(
                                                option =>
                                                  option.value ===
                                                  validation.values.buyer
                                              )}
                                              onChange={val =>
                                                validation.setFieldValue(
                                                  "buyer",
                                                  val.value
                                                )
                                              }
                                            />
                                            {validation.touched.buyer &&
                                            validation.errors.buyer ? (
                                              <div className="text-danger mt-1">
                                                {validation.errors.buyer}
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                      <Col lg={6}>
                                        <div>
                                          {/* Broker Name */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Broker Name{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              :
                                            </Label>
                                            <Select
                                              options={brokerOptions}
                                              value={brokerOptions.find(
                                                option =>
                                                  option.value ===
                                                  validation.values.broker
                                              )}
                                              onChange={val =>
                                                validation.setFieldValue(
                                                  "broker",
                                                  val.value
                                                )
                                              }
                                            />
                                            {validation.touched.broker &&
                                            validation.errors.broker ? (
                                              <div className="text-danger mt-1">
                                                {validation.errors.broker}
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                    </Row>

                                    <Row>
                                      <Col lg={6}>
                                        <div>
                                          {/* Commodity */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Commodity{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              :
                                            </Label>
                                            <Select
                                              options={commodityOptions}
                                              value={commodityOptions.find(
                                                option =>
                                                  option.value ===
                                                  validation.values.commodity
                                              )}
                                              onChange={val =>
                                                validation.setFieldValue(
                                                  "commodity",
                                                  val.value
                                                )
                                              }
                                            />
                                            {validation.touched.commodity &&
                                            validation.errors.commodity ? (
                                              <div className="text-danger mt-1">
                                                {validation.errors.commodity}
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                      <Col lg={6}>
                                        <div>
                                          {/* Contract No */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Contract No{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              :
                                            </Label>
                                            <Input
                                              type="text"
                                              name="contractno"
                                              className="form-control"
                                              value={validation.values.contractno}
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                            />
                                            {validation.touched.contractno &&
                                            validation.errors.contractno ? (
                                              <div className="text-danger mt-1">
                                                {validation.errors.contractno}
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                    </Row>

                                    <Row>
                                      <Col lg={6}>
                                        <div>
                                          {/* Contract Delivery Date Start */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Contract Delivery Start Date{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              :
                                            </Label>
                                            <Input
                                              type="date"
                                              name="contractDeliveryStartDate"
                                              className="form-control"
                                              value={validation.values.contractDeliveryStartDate}
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                            />
                                            {validation.touched
                                              .contractDeliveryStartDate &&
                                            validation.errors
                                              .contractDeliveryStartDate ? (
                                              <div className="text-danger mt-1">
                                                {
                                                  validation.errors
                                                    .contractDeliveryStartDate
                                                }
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                      <Col lg={6}>
                                        <div>
                                          {/* Contract Delivery End Date */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Contract Delivery End Date{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              :
                                            </Label>
                                            <Input
                                              type="date"
                                              name="contractDeliveryendDate"
                                              className="form-control"
                                              value={validation.values.contractDeliveryendDate}
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                            />
                                            {validation.touched
                                              .contractDeliveryendDate &&
                                            validation.errors
                                              .contractDeliveryendDate ? (
                                              <div className="text-danger mt-1">
                                                {
                                                  validation.errors
                                                    .contractDeliveryendDate
                                                }
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                    </Row>

                                    <Row>
                                      <Col lg={4}>
                                        <div>
                                          {/* Price */}
                                          <div className="form-group mb-4">
                                            <Label>
                                              Price{" "}
                                              <span className="text-danger">
                                                *
                                              </span>{" "}
                                              : Rs :{" "}
                                            </Label>
                                            <Input
                                              type="text"
                                              name="price"
                                              className="form-control"
                                              value={validation.values.price}
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                            />
                                            {validation.touched.price &&
                                            validation.errors.price ? (
                                              <div className="text-danger mt-1">
                                                {validation.errors.price}
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                      <Col lg={2}>
                                        <div>
                                          {/* Per */}
                                          <div className="form-group mb-4">
                                            <Label>Per :</Label>
                                            <Select
                                              options={priceOptions}
                                              value={priceOptions.find(
                                                option =>
                                                  option.value ===
                                                  validation.values.per
                                              )}
                                              onChange={val =>
                                                validation.setFieldValue(
                                                  "per",
                                                  val.value
                                                )
                                              }
                                            />
                                            {validation.touched.per &&
                                            validation.errors.per ? (
                                              <div className="text-danger mt-1">
                                                {validation.errors.per}
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                      </Col>
                                    </Row>

                                    <Row>
                                      <Col lg={6}>
                                        <div>
                                          <div className="form-group text-end mt-4">
                                            <button
                                              className="btn btn-primary w-md"
                                              type="submit"
                                            >
                                              Submit
                                            </button>
                                          </div>
                                        </div>
                                      </Col>
                                    </Row>
                                  </div>
                              </Form>

                              {showTable && (
                                <div className="card-design mt-3">
                                  <div className="table-responsive text-center">
                                    <Table className="table mb-0">
                                      <thead className="table-light">
                                        <tr>
                                          <th>#</th>
                                          <th>Contract No</th>
                                          <th>Buyer</th>
                                          <th> Seller </th>
                                          <th> Commodity </th>
                                          <th> Volume </th>
                                          <th> Price </th>
                                          <th> Delivery Period </th>
                                          <th> Action </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        <tr>
                                          <th scope="row">1</th>
                                          <td>CNT001</td>
                                          <td>Buyer A</td>
                                          <td>Seller X</td>
                                          <td>Wheat</td>
                                          <td>100 Ton</td>
                                          <td>Rs 2500/Quintal</td>
                                          <td>Jan-Mar 2024</td>
                                          <td>
                                            <button
                                              className="btn btn-primary w-md"
                                              type="button"
                                              onClick={handleSelect}
                                            >
                                              Select
                                            </button>
                                          </td>
                                        </tr>
                                      </tbody>
                                    </Table>
                                  </div>
                                </div>
                              )}
                            </CardBody>
                          </Card>
                        </Col>
                      </Row>
                    </div>
                  </TabPane>
                </TabContent>
                 )}
              </div>
            </div>
          </Col>
        </Row>

        {/* MODAL 1: UPDATE NEW LOADING */}
        <Modal isOpen={showModal === "1"} toggle={() => setShowModal(false)} size="lg">
          <ModalHeader toggle={() => setShowModal(false)}>
            Update New Loading
          </ModalHeader>

          <ModalBody>
            <Form>
              <Row>
                <Col lg={6}>
                  <Label>Date of Loading*</Label>
                  <Input type="date" />
                </Col>

                <Col lg={6}>
                  <Label>Truck No*</Label>
                  <Input type="text" placeholder="Alphanumeric" />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Driver Mobile No*</Label>
                  <Input type="text" maxLength={10} />
                </Col>

                <Col lg={6}>
                  <Label>Loaded Quantity*</Label>
                  <Input type="text" />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={12}>
                  <Label>Link Invoice*</Label>
                  <Input type="text" />
                </Col>
              </Row>

              <hr />

              <h5>Select Documents</h5>

              {[
                "Bilti",
                "Weight Scale Ticket",
                "Quality Report",
                "Mandi NOC",
                "E-way Bill",
                "Insurance",
                "Other Documents",
              ].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <Input type="checkbox" /> {doc}
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openCamera(doc)}
                    >
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() => openFileDialog(doc)}
                    >
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <button className="btn btn-primary mt-4">Submit</button>
            </Form>
          </ModalBody>
        </Modal>

        {/* MODAL 2: ADD DOCUMENTS IN A LOADING */}
        <Modal isOpen={showModal === "2"} toggle={() => setShowModal(false)} size="lg">
          <ModalHeader toggle={() => setShowModal(false)}>
            Add Documents in a Loading
          </ModalHeader>

          <ModalBody>
            <Form>
              <Row>
                <Col lg={6}>
                  <Label>Truck No*</Label>
                  <Input type="text" placeholder="Alphanumeric" />
                </Col>
              </Row>

              <h5>Select Documents to be Uploaded </h5>

              {[
                "Quality Report",
                "Mandi NOC",
                "E-way Bill",
                "Insurance",
                "Other Documents",
              ].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <Input type="checkbox" /> {doc}
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openCamera(doc)}
                    >
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() => openFileDialog(doc)}
                    >
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <button className="btn btn-primary mt-4">Submit</button>
            </Form>
          </ModalBody>
        </Modal>

        {/* MODAL 3: UPDATE CHANGE IN TRUCK */}
        <Modal isOpen={showModal === "3"} toggle={() => setShowModal(false)} size="lg">
          <ModalHeader toggle={() => setShowModal(false)}>
            Update Change in Truck
          </ModalHeader>

          <ModalBody>
            <Form>
              <Row>
                <Col lg={6}>
                  <Label>Date of Change *</Label>
                  <Input type="date" />
                </Col>

                <Col lg={6}>
                  <Label>Place of Change *</Label>
                  <Input type="text" placeholder="Alphanumeric" />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Old Truck No *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
                <Col lg={6}>
                  <Label>Quality Shifted *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>New Truck No *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
                <Col lg={6}>
                  <Label>New Driver Mobile No *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Reason Of Change *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
              </Row>

              {["Upload Bilty of new Truck"].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openCamera(doc)}
                    >
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() => openFileDialog(doc)}
                    >
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <button className="btn btn-primary mt-4">Submit</button>
            </Form>
          </ModalBody>
        </Modal>
      </Container>
    </div>
  )
}

export default LoadingAndUnloading
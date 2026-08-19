import React from "react";
import { Pagination } from "antd";

const PaginationComponent = ({ currentPage, total, pageSize, onChange }) => {
  return (
    <Pagination
      current={currentPage}
      total={total}
      pageSize={pageSize}
      onChange={onChange}
      showSizeChanger
      pageSizeOptions={["5", "10", "20", "50"]}
      style={{ marginTop: "20px", textAlign: "center" }}
    />
  );
};

export default PaginationComponent;

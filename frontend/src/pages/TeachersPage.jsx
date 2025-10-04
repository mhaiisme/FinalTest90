// src/pages/TeachersPage.jsx
import React, { useEffect, useState } from "react";
import { Button, Drawer, Form, Input, Table, Tag, Select, DatePicker } from "antd";
import teacherApi from "../api/teacherApi";

const TeachersPage = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [form] = Form.useForm();

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await teacherApi.getAll();
      setTeachers(res);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleCreate = async (values) => {
    try {
      await teacherApi.create(values);
      fetchTeachers();
      setDrawerOpen(false);
      form.resetFields();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { title: "Mã số", dataIndex: "code", key: "code" },
    { title: "Giáo viên", dataIndex: "name", key: "name" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Chuyên ngành", dataIndex: ["degrees", "major"], key: "major" },
    { title: "Vị trí công tác", dataIndex: "positionName", key: "position" },
    { title: "Địa chỉ", dataIndex: "address", key: "address" },
    { 
      title: "Trạng thái", 
      dataIndex: "isActive", 
      key: "status", 
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Đang công tác" : "Ngừng công tác"}
        </Tag>
      )
    },
    {
      title: "Hành động",
      render: () => <Button type="link">Chi tiết</Button>,
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, textAlign: "right" }}>
        <Button type="primary" onClick={() => setDrawerOpen(true)}>+ Tạo mới</Button>
      </div>

      <Table 
        rowKey="_id" 
        loading={loading} 
        dataSource={teachers} 
        columns={columns} 
        pagination={{ pageSize: 10 }} 
      />

      <Drawer
        title="Tạo thông tin giáo viên mới"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={500}
      >
        <Form layout="vertical" form={form} onFinish={handleCreate}>
          <Form.Item label="Họ và tên" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Ngày sinh" name="dob">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="Số điện thoại" name="phoneNumber">
            <Input />
          </Form.Item>
          <Form.Item label="Email" name="email">
            <Input />
          </Form.Item>
          <Form.Item label="Số CCCD" name="identity">
            <Input />
          </Form.Item>
          <Form.Item label="Địa chỉ" name="address">
            <Input />
          </Form.Item>
          <Form.Item label="Học vị" name={["degrees", "type"]}>
            <Select options={[{value:"Cử nhân", label:"Cử nhân"},{value:"Thạc sĩ", label:"Thạc sĩ"}]} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Lưu</Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default TeachersPage;

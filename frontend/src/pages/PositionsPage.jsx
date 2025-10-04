// src/pages/PositionsPage.jsx
import React, { useEffect, useState } from "react";
import { Button, Drawer, Form, Input, Table, Tag, Radio } from "antd";
import positionApi from "../api/positionApi";

const PositionsPage = () => {
  const [positions, setPositions] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    const res = await positionApi.getAll();
    setPositions(res);
  };

  const handleCreate = async (values) => {
    await positionApi.create(values);
    fetchPositions();
    setDrawerOpen(false);
    form.resetFields();
  };

  const columns = [
    { title: "Mã", dataIndex: "code", key: "code" },
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Mô tả", dataIndex: "des", key: "des" },
    { 
      title: "Trạng thái", 
      dataIndex: "isActive", 
      render: (active) => <Tag color={active ? "green" : "red"}>{active ? "Hoạt động" : "Ngừng"}</Tag> 
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, textAlign: "right" }}>
        <Button type="primary" onClick={() => setDrawerOpen(true)}>+ Tạo mới</Button>
      </div>

      <Table rowKey="_id" dataSource={positions} columns={columns} pagination={false} />

      <Drawer
        title="Tạo mới Vị trí công tác"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={400}
      >
        <Form layout="vertical" form={form} onFinish={handleCreate}>
          <Form.Item label="Mã" name="code" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Tên" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Mô tả" name="des">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item label="Trạng thái" name="isActive" initialValue={true}>
            <Radio.Group>
              <Radio value={true}>Hoạt động</Radio>
              <Radio value={false}>Ngừng</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Lưu</Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default PositionsPage;

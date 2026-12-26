// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Equipment } from "../types";
import "./EquipmentRow.css";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import { USER_ID } from "../user";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const free = item.status === "available";
  const queryClient = useQueryClient()

  const borrow = useMutation({
    mutationFn: (id: number) => borrowRequest(id, USER_ID),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["items"]
    })
  })

  const giveBack = useMutation({
    mutationFn: (id: number) => returnRequest(id),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["items"]
    })
  })

  const remove = useMutation({
    mutationFn: (id: number) => removeRequest(id),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["items"]
    })
  })

  const borrowing = borrow.isPending && borrow.variables === item.id
  const givingBack = giveBack.isPending && giveBack.variables === item.id

  return (
    <li className={free ? "row free" : "row busy"}>
      <span>{item.name} · {borrowing ? "กำลังยืม..." : givingBack ? "กำลังคืน..." : free ? "ว่าง" : `${item.borrowedBy ?? "-"}ยืม`}</span>
      {/* {item.name} · {free ? "ว่าง" : `${item.borrowedBy ?? "-"}ยืม`} */}
      {free ? <button onClick={() => borrow.mutate(item.id)} type="button" disabled={borrow.isPending}>ยืม</button> 
      : <button onClick={() => giveBack.mutate(item.id)} type="button" disabled={giveBack.isPending}>คืน</button>}

      <button onClick={() => remove.mutate(item.id)} type="button" disabled={remove.isPending}>ลบ</button>

      {/* <span>{item.name} · {borrowing ? "กำลังยืม..." : item.status}</span> */}

      {borrow.isError && <span role="alert">{borrow.error.message}</span>}
      {giveBack.isError && <span role="alert">{giveBack.error.message}</span>}
      {remove.isError && <span role="alert">{remove.error.message}</span>}
    </li>
  );
}
